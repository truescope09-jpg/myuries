import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"
import Razorpay from "https://esm.sh/razorpay@2.9.2"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { courseId } = await req.json()

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )

    const { data: { user } } = await supabaseClient.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    // Get course details
    const { data: course, error: courseError } = await supabaseClient
      .from('courses')
      .select('*')
      .eq('id', courseId)
      .single()

    if (courseError || !course) throw new Error('Course not found')

    // Verify all tasks submitted
    const { count: taskCount } = await supabaseClient
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('course_id', courseId)

    const { count: submissionCount } = await supabaseClient
      .from('submissions')
      .select('*', { count: 'exact', head: true })
      .eq('course_id', courseId)
      .eq('user_id', user.id)
      .eq('status', 'submitted')

    if (submissionCount !== taskCount) {
      throw new Error('Not all tasks submitted')
    }

    const price = Number(course.price_inr || 0)
    const gst = Number(course.gst_percent ?? 18)
    const tax = Math.round(price * gst) / 100
    const total = price + tax

    const razorpay = new Razorpay({
      key_id: Deno.env.get('RAZORPAY_KEY_ID'),
      key_secret: Deno.env.get('RAZORPAY_KEY_SECRET'),
    })

    const order = await razorpay.orders.create({
      amount: Math.round(total * 100), // in paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    })

    // Create payment record
    const { data: payment, error: paymentError } = await supabaseClient
      .from('payments')
      .insert({
        user_id: user.id,
        course_id: courseId,
        amount: price,
        tax_amount: tax,
        total_amount: total,
        razorpay_order_id: order.id,
        status: 'created'
      })
      .select()
      .single()

    if (paymentError) throw paymentError

    return new Response(
      JSON.stringify({ order, payment }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
