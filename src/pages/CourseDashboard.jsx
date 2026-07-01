import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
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
    setLoading(true);
    const [c, t, enr, subs, pays, certs] = await Promise.all([
      base44.entities.Course.get(id),
      base44.entities.Task.filter({ course_id: id }, "order_index"),
      base44.entities.Enrollment.filter({ course_id: id, user_id: user.id }),
      base44.entities.Submission.filter({ course_id: id, user_id: user.id }),
      base44.entities.Payment.filter({ course_id: id, user_id: user.id }, "-created_date"),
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
    setLoading(false);
  }, [id, user, navigate]);

  useEffect(() => {
    load();
  }, [load]);

  const genCode = (prefix) =>
    `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const submittedCount = tasks.filter((t) => submissions.find((s) => s.task_id === t.id)?.status === "submitted").length;
  const progressPercent = tasks.length > 0 ? Math.round((submittedCount / tasks.length) * 100) : 0;
  const allTasksSubmitted = tasks.length > 0 && submittedCount === tasks.length;

  const handlePay = async () => {
    if (!allTasksSubmitted) return;
    setPaying(true);
    try {
      const unlockCode = `EDU-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const newPayment = await base44.entities.Payment.create({
        user_id: user.id,
        course_id: id,
        amount: price,
        tax_amount: Number(tax),
        total_amount: Number(total),
        status: "paid",
        unlock_code: unlockCode,
      });
      const issueDate = new Date().toISOString().slice(0, 10);
      await Promise.all([
        base44.entities.Certificate.create({
          user_id: user.id,
          course_id: id,
          type: "completion",
          unique_code: genCode("CMP"),
          student_name: enrollment.full_name,
          course_name: course.title,
          issue_date: issueDate,
        }),
        base44.entities.Certificate.create({
          user_id: user.id,
          course_id: id,
          type: "verification",
          unique_code: genCode("VER"),
          student_name: enrollment.full_name,
          course_name: course.title,
          issue_date: issueDate,
        }),
        base44.entities.Enrollment.update(enrollment.id, { status: "completed" }),
      ]);
      setPayment(newPayment);
      toast({ title: "Payment successful!", description: "Your certificates are ready." });
      load();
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
          <span className="text-sm text-muted-foreground">{submittedCount}/{tasks.length} tasks completed</span>
        </div>
        <Progress value={progressPercent} />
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