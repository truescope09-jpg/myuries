import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";

export default function CourseCard({ course }) {
  const total = (Number(course.price_inr || 0) * (1 + Number(course.gst_percent ?? 18) / 100)).toFixed(2);
  return (
    <Link
      to={`/course/${course.id}`}
      className="group block rounded-2xl overflow-hidden border border-border bg-card hover:shadow-2xl hover:border-accent/50 transition-all duration-300 hover:-translate-y-1"
    >
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
      </div>
      <div className="p-5">
        <Badge variant="secondary" className="mb-2 font-medium">{course.category}</Badge>
        <h3 className="font-heading text-lg font-bold text-foreground mb-1">{course.title}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{course.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-primary">
            <span className="font-mono">₹{course.price_inr}</span> <span className="text-xs text-muted-foreground font-normal">+18% GST</span>
          </span>
          <span className="text-xs font-medium" style={{ color: "#F5A623" }}>Total <span className="font-mono text-sm">₹{total}</span></span>
        </div>
      </div>
    </Link>
  );
}