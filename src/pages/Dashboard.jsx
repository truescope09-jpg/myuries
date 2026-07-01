import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Progress } from "@/components/ui/progress";
import { Loader2, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const enrollments = await base44.entities.Enrollment.filter({ user_id: user.id }, "-created_date");
      const withCourses = await Promise.all(
        enrollments.map(async (e) => {
          const [course, tasks, submissions] = await Promise.all([
            base44.entities.Course.get(e.course_id),
            base44.entities.Task.filter({ course_id: e.course_id }),
            base44.entities.Submission.filter({ course_id: e.course_id, user_id: user.id, status: "submitted" }),
          ]);
          const total = tasks.length;
          const done = submissions.length;
          const percent = total > 0 ? Math.round((done / total) * 100) : 0;
          return { enrollment: e, course, total, done, percent };
        })
      );
      setItems(withCourses);
      setLoading(false);
    })();
  }, [user]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-heading text-3xl font-bold mb-2">My Dashboard</h1>
      <p className="text-muted-foreground mb-8">Track your enrolled courses, tasks, and certificates.</p>

      {items.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          You haven't enrolled in any course yet.{" "}
          <Link to="/home" className="text-primary font-medium hover:underline">
            Browse courses
          </Link>
          .
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {items.map(({ enrollment, course, total, done, percent }) => (
            <Link
              key={enrollment.id}
              to={`/course/${course.id}/dashboard`}
              className="flex flex-col gap-3 p-5 bg-card border border-border rounded-2xl hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-heading font-bold">{course.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 capitalize">Status: {enrollment.status}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>Task Progress</span>
                  <span>{done}/{total} completed</span>
                </div>
                <Progress value={percent} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}