import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { supabase } from "@/api/supabaseClient";
import { useAuth } from "@/lib/AuthContext";
import TaskSubmissionCard from "@/components/tasks/TaskSubmissionCard";
import CertificateCard from "@/components/certificates/CertificateCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Loader2, KeyRound, IndianRupee } from "lucide-react";
import { toast } from "@/components/ui/use-toast";

export default function CourseDashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [payment, setPayment] = useState(null);
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const [c, t, enr, subs, pays, certs] = await Promise.all([
        base44.entities.Course.get(id),
        base44.entities.Task.filter({ course_id: id }, "order_index"),
        base44.entities.Enrollment.filter({ course_id: id, user_id: user.id }),
        base44.entities.Submission.filter({ course_id: id, user_id: user.id }),
        base44.entities.Payment.filter({ course_id: id, user_id: user.id }, "-created_at"),
        base44.entities.Certificate.filter({ course_id: id, user_id: user.id }),
      ]);
      if (!enr?.[0]) {
        navigate(`/course/${id}`);
        return;
      }
      setCourse(c);
      setTasks(t);
      setEnrollment(enr[0]);
      setSubmissions(subs);
      setPayment(pays?.[0] || null);
      setCertificates(certs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id, user, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const submittedCount = tasks.filter((t) => submissions.find((s) => s.task_id === t.id)?.status === "submitted").length;
  const progressPercent = tasks.length > 0 ? Math.round((submittedCount / tasks.length) * 100) : 0;
  const allTasksSubmitted = tasks.length > 0 && submittedCount === tasks.length;

  const handlePay = async () => {
    if (!allTasksSubmitted) return;
    setPaying(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-razorpay-order', {
        body: { courseId: id }
      });

      if (error) throw error;

      const { order } = data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: "LMS Course",
        description: `Payment for ${course.title}`,
        order_id: order.id,
        handler: async (response) => {
          try {
            const { error: verifyError } = await supabase.functions.invoke('verify-razorpay-payment', {
              body: {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature
              }
            });
            if (verifyError) throw verifyError;
            toast({ title: "Payment successful!", description: "Your certificates are ready." });
            load();
          } catch (err) {
            toast({ title: "Verification failed", description: err.message, variant: "destructive" });
          }
        },
        prefill: {
          name: enrollment.full_name,
          email: user.email,
        },
        theme: {
          color: "#3B82F6",
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setPaying(false);
    }
  };

  if (loading || !course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center text-muted-foreground">
        <Loader2 className="w-6 h-6 animate-spin mx-auto" />
      </div>
    );
  }

  const gst = Number(course.gst_percent ?? 18);
  const price = Number(course.price_inr || 0);
  const tax = Math.round(price * gst) / 100;
  const total = (price + tax).toFixed(2);
  const isPaid = payment?.status === "paid";

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-heading text-3xl font-bold mb-1">{course.title}</h1>
      <p className="text-muted-foreground mb-8">Welcome, {enrollment.full_name}</p>

      <div className="bg-card border border-border rounded-2xl p-6 mb-8">
        <h2 className="font-heading text-xl font-bold mb-4">Payment & Unlock</h2>
        {isPaid ? (
          <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
            <KeyRound className="w-5 h-5 text-emerald-600" />
            <div>
              <p className="text-sm text-muted-foreground">Your unlock code</p>
              <p className="font-mono font-bold text-emerald-700">{payment.unlock_code}</p>
            </div>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-2 text-sm">
                <IndianRupee className="w-4 h-4" style={{ color: "#F5A623" }} />
                <span>
                  ₹{price} + {gst}% GST = <strong>₹{total}</strong>
                </span>
              </div>
              <Button onClick={handlePay} disabled={paying || !allTasksSubmitted} className="font-medium">
                {paying ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay ₹${total}`
                )}
              </Button>
            </div>
            {!allTasksSubmitted && (
              <p className="text-xs text-muted-foreground mt-3">Submit all tasks below before you can pay and unlock your certificates.</p>
            )}
          </div>
        )}
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading text-lg font-bold">Your Progress</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-accent">{progressPercent}%</span>
            <span className="text-sm text-muted-foreground">({submittedCount}/{tasks.length} tasks)</span>
          </div>
        </div>
        <Progress value={progressPercent} className="h-3" indicatorClassName="bg-accent" />
      </div>

      <div className="space-y-4 mb-10">
        <h2 className="font-heading text-xl font-bold">Tasks</h2>
        {tasks.map((task) => (
          <TaskSubmissionCard
            key={task.id}
            task={task}
            userId={user.id}
            submission={submissions.find((s) => s.task_id === task.id)}
            onSaved={load}
          />
        ))}
      </div>

      {isPaid && certificates.length > 0 && (
        <div className="space-y-6">
          <h2 className="font-heading text-xl font-bold">Your Certificates</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {certificates.map((cert) => (
              <CertificateCard key={cert.id} certificate={cert} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
