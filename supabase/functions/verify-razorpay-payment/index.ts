import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json()

    // Verify signature
    const secret = Deno.env.get('RAZORPAY_KEY_SECRET')!
    const body = razorpay_order_id + "|" + razorpay_payment_id

    // Manual HMAC verification in Deno
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    )
    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(body)
    )
    const expectedSignature = Array.from(new Uint8Array(signature))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')

    if (expectedSignature !== razorpay_signature) {
      throw new Error('Invalid signature')
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Update payment
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments')
      .update({
        status: 'paid',
        razorpay_payment_id,
        unlock_code: `EDU-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
      })
      .eq('razorpay_order_id', razorpay_order_id)
      .select()
      .single()

    if (paymentError) throw paymentError

    // Get enrollment and course info
    const { data: enrollment } = await supabaseClient
      .from('enrollments')
      .select('*, courses(*)')
      .eq('course_id', payment.course_id)
      .eq('user_id', payment.user_id)
      .single()

    // Generate certificates
    const genCode = (prefix: string) =>
      `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const issueDate = new Date().toISOString().slice(0, 10);

    await supabaseClient.from('certificates').insert([
      {
        user_id: payment.user_id,
        course_id: payment.course_id,
        type: 'completion',
        unique_code: genCode("CMP"),
        student_name: enrollment.full_name,
        course_name: enrollment.courses.title,
        issue_date: issueDate,
      },
      {
        user_id: payment.user_id,
        course_id: payment.course_id,
        type: 'verification',
        unique_code: genCode("VER"),
        student_name: enrollment.full_name,
        course_name: enrollment.courses.title,
        issue_date: issueDate,
      }
    ])

    // Update enrollment
    await supabaseClient
      .from('enrollments')
      .update({ status: 'completed' })
      .eq('id', enrollment.id)

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
