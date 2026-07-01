import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import AdminCourseForm from "@/components/admin/AdminCourseForm";
import AdminTaskForm from "@/components/admin/AdminTaskForm";
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, ShieldCheck } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [tasksByCourse, setTasksByCourse] = useState({});
  const [expanded, setExpanded] = useState(null);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [courseForm, setCourseForm] = useState({ open: false, course: null });
  const [taskForm, setTaskForm] = useState({ open: false, task: null, courseId: null });

  const loadCourses = async () => setCourses(await base44.entities.Course.list("-created_date"));
  const loadUsers = async () => setUsers(await base44.entities.User.list());
  const loadPayments = async () => setPayments(await base44.entities.Payment.filter({ status: "paid" }, "-created_date"));

  useEffect(() => {
    if (user?.role === "admin") {
      loadCourses();
      loadUsers();
      loadPayments();
    }
  }, [user]);

  const toggleExpand = async (courseId) => {
    if (expanded === courseId) {
      setExpanded(null);
      return;
    }
    if (!tasksByCourse[courseId]) {
      const t = await base44.entities.Task.filter({ course_id: courseId }, "order_index");
      setTasksByCourse((m) => ({ ...m, [courseId]: t }));
    }
    setExpanded(courseId);
  };

  const saveCourse = async (data) => {
    if (data.id) await base44.entities.Course.update(data.id, data);
    else await base44.entities.Course.create(data);
    await loadCourses();
  };

  const deleteCourse = async (id) => {
    await base44.entities.Course.delete(id);
    await loadCourses();
  };

  const saveTask = async (data) => {
    const courseId = taskForm.courseId;
    if (data.id) await base44.entities.Task.update(data.id, data);
    else await base44.entities.Task.create({ ...data, course_id: courseId });
    const t = await base44.entities.Task.filter({ course_id: courseId }, "order_index");
    setTasksByCourse((m) => ({ ...m, [courseId]: t }));
  };

  const deleteTask = async (courseId, taskId) => {
    await base44.entities.Task.delete(taskId);
    const t = await base44.entities.Task.filter({ course_id: courseId }, "order_index");
    setTasksByCourse((m) => ({ ...m, [courseId]: t }));
  };

  const toggleAdmin = async (u) => {
    await base44.entities.User.update(u.id, { role: u.role === "admin" ? "user" : "admin" });
    await loadUsers();
  };

  if (user?.role !== "admin") {
    return <div className="max-w-2xl mx-auto px-4 py-24 text-center text-muted-foreground">You need admin access to view this page.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="font-heading text-3xl font-bold mb-8">Admin Dashboard</h1>
      <Tabs defaultValue="courses">
        <TabsList className="mb-6">
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="courses">
          <div className="flex justify-end mb-4">
            <Button onClick={() => setCourseForm({ open: true, course: null })} className="font-medium">
              <Plus className="w-4 h-4 mr-2" /> Add Course
            </Button>
          </div>
          <div className="space-y-4">
            {courses.map((c) => (
              <div key={c.id} className="bg-card border border-border rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-heading font-bold">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      ₹{c.price_inr} + {c.gst_percent}% GST · {c.category} · {c.is_active ? "Active" : "Inactive"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button size="icon" variant="ghost" onClick={() => toggleExpand(c.id)}>
                      {expanded === c.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => setCourseForm({ open: true, course: c })}>
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button size="icon" variant="ghost" onClick={() => deleteCourse(c.id)}>
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                {expanded === c.id && (
                  <div className="mt-4 pt-4 border-t border-border space-y-2">
                    <div className="flex justify-end">
                      <Button size="sm" variant="outline" onClick={() => setTaskForm({ open: true, task: null, courseId: c.id })}>
                        <Plus className="w-3 h-3 mr-1" /> Add Task
                      </Button>
                    </div>
                    {(tasksByCourse[c.id] || []).map((t) => (
                      <div key={t.id} className="flex items-center justify-between text-sm p-2 rounded-lg bg-secondary/50">
                        <span>{t.title}</span>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setTaskForm({ open: true, task: t, courseId: c.id })}>
                            <Pencil className="w-3 h-3" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => deleteTask(c.id, t.id)}>
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="space-y-2">
            {users.map((u) => (
              <div key={u.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl">
                <div>
                  <p className="font-medium">{u.full_name || u.email}</p>
                  <p className="text-xs text-muted-foreground">{u.email}</p>
                </div>
                <Button size="sm" variant={u.role === "admin" ? "secondary" : "outline"} onClick={() => toggleAdmin(u)}>
                  <ShieldCheck className="w-3 h-3 mr-1" /> {u.role === "admin" ? "Remove Admin" : "Make Admin"}
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="payments">
          <div className="space-y-2">
            {payments.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl text-sm">
                <div>
                  <p className="font-medium">₹{p.total_amount}</p>
                  <p className="text-xs text-muted-foreground">Unlock: {p.unlock_code}</p>
                </div>
                <span className="text-xs text-muted-foreground">{new Date(p.created_date).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <AdminCourseForm open={courseForm.open} onOpenChange={(v) => setCourseForm((f) => ({ ...f, open: v }))} course={courseForm.course} onSaved={saveCourse} />
      <AdminTaskForm open={taskForm.open} onOpenChange={(v) => setTaskForm((f) => ({ ...f, open: v }))} task={taskForm.task} onSaved={saveTask} />
    </div>
  );
}