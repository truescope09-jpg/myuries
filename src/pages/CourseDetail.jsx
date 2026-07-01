import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import EnrollModal from "@/components/courses/EnrollModal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, IndianRupee, ListChecks } from "lucide-react";
import { motion } from "framer-motion";

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [course, setCourse] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated]);

  const load = async () => {
    setLoading(true);
    const [c, t] = await Promise.all([
      base44.entities.Course.get(id),
      base44.entities.Task.filter({ course_id: id }, "order_index"),
    ]);
    setCourse(c);
    setTasks(t);
    if (isAuthenticated && user) {
      const enr = await base44.entities.Enrollment.filter({ course_id: id, user_id: user.id });
      setEnrollment(enr?.[0] || null);
    }
    setLoading(false);
  };

  const handleEnroll = async (fullName) => {
    await base44.entities.Enrollment.create({ course_id: id, user_id: user.id, full_name: fullName });
    setModalOpen(false);
    navigate(`/course/${id}/dashboard`);
  };

  const handleEnrollClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setModalOpen(true);
  };

  if (loading || !course) {
    return <div className="max-w-4xl mx-auto px-4 py-24 text-center text-muted-foreground">Loading course...</div>;
  }

  const total = (Number(course.price_inr || 0) * (1 + Number(course.gst_percent ?? 18) / 100)).toFixed(2);

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <img src={course.thumbnail_url} alt={course.title} className="w-full h-64 object-cover rounded-2xl mb-8" />
        <Badge variant="secondary" className="mb-3">{course.category}</Badge>
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-3">{course.title}</h1>
        <p className="text-muted-foreground text-lg mb-6">{course.description}</p>

        <div className="flex items-center gap-3 mb-8">
          <IndianRupee className="w-5 h-5" style={{ color: "#F5A623" }} />
          <span className="font-semibold">₹{course.price_inr} + 18% GST = ₹{total}</span>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 mb-8">
          <h2 className="font-heading text-xl font-bold mb-4 flex items-center gap-2">
            <ListChecks className="w-5 h-5 text-primary" /> Course Tasks
          </h2>
          <ul className="space-y-3">
            {tasks.map((t, i) => (
              <li key={t.id} className="flex items-start gap-3 text-sm">
                <span className="w-6 h-6 rounded-full bg-secondary flex items-center justify-center text-xs font-semibold shrink-0">{i + 1}</span>
                <span>{t.title}</span>
              </li>
            ))}
          </ul>
        </div>

        {enrollment ? (
          <Button onClick={() => navigate(`/course/${id}/dashboard`)} className="h-12 px-8 font-medium">
            <CheckCircle2 className="w-4 h-4 mr-2" /> Go to Course Dashboard
          </Button>
        ) : (
          <Button onClick={handleEnrollClick} className="h-12 px-8 font-medium">Enroll Now</Button>
        )}
      </motion.div>

      <EnrollModal open={modalOpen} onOpenChange={setModalOpen} onSubmit={handleEnroll} defaultName={user?.full_name || ""} />
    </div>
  );
}