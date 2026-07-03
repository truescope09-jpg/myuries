import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import CourseCard from "@/components/courses/CourseCard";
import { motion } from "framer-motion";
import { GraduationCap } from "lucide-react";

export default function Home() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const list = await base44.entities.Course.list("-created_at");
      setCourses(list.filter((c) => c.is_active !== false));
      setLoading(false);
    })();
  }, []);

  return (
    <>
      <section className="relative max-w-5xl mx-auto px-4 pt-20 pb-16 text-center overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-secondary text-xs font-medium mb-6">
            <GraduationCap className="w-3.5 h-3.5" style={{ color: "#F5A623" }} /> Academic Excellence, Verified
          </div>
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4 tracking-tight">
            Learn. Complete Tasks. <span style={{ color: "#F5A623" }}>Get Certified.</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Enroll in trending courses, complete hands-on tasks, and earn dual, independently verifiable certificates.
          </p>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto px-4 pb-24">
        <h2 className="font-heading text-2xl font-bold mb-6">Trending Courses</h2>
        {loading ? (
          <p className="text-muted-foreground">Loading courses...</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course, i) => (
              <motion.div
                key={course.id}
                className="relative"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
              >
                {i === 0 && (
                  <div className="absolute -top-2 -right-2 z-10 bg-accent text-accent-foreground text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
                    TRENDING
                  </div>
                )}
                <CourseCard course={course} />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}