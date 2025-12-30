"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { usePersistentState } from "@/hooks/usePersistentState";
import type {
  AdminTask,
  AttendanceRecord,
  AttendanceStatus,
  RanaHazirHaiState,
  Student,
  Teacher,
} from "@/lib/types";
import { formatDate, formatTime, todayISO } from "@/lib/utils";

const storageKey = "rana-hazir-hai";

const baseState: RanaHazirHaiState = {
  students: [
    {
      id: "stu-1",
      name: "Amina Khan",
      grade: "Grade 6",
      guardian: "Farah Khan",
      contact: "+92 300 1112233",
      status: "active",
    },
    {
      id: "stu-2",
      name: "Bilal Ahmed",
      grade: "Grade 8",
      guardian: "Sajid Ahmed",
      contact: "+92 345 9988776",
      status: "active",
    },
    {
      id: "stu-3",
      name: "Zoya Malik",
      grade: "Grade 5",
      guardian: "Irum Malik",
      contact: "+92 321 4455660",
      status: "active",
    },
  ],
  teachers: [
    {
      id: "t-1",
      name: "Sir Hassan Raza",
      subject: "Mathematics",
      contact: "+92 300 4455123",
      status: "active",
    },
    {
      id: "t-2",
      name: "Madam Sara Gul",
      subject: "English",
      contact: "+92 333 7788991",
      status: "active",
    },
    {
      id: "t-3",
      name: "Coach Imran Ali",
      subject: "Physical Education",
      contact: "+92 314 1122334",
      status: "active",
    },
  ],
  attendance: [],
  tasks: [
    {
      id: "task-1",
      title: "Monthly fee collection reconciliation",
      dueDate: todayISO(),
      priority: "high",
      completed: false,
    },
    {
      id: "task-2",
      title: "Update staff duty rota for morning assembly",
      dueDate: nextWorkingDay(1),
      priority: "medium",
      completed: false,
    },
    {
      id: "task-3",
      title: "Send SMS summary to guardians",
      dueDate: nextWorkingDay(0),
      priority: "low",
      completed: true,
    },
  ],
};

function nextWorkingDay(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return date.toISOString().split("T")[0];
}

export default function Home() {
  const [state, setState, isHydrated] = usePersistentState<RanaHazirHaiState>(
    storageKey,
    baseState,
  );
  const [selectedTab, setSelectedTab] = useState<"students" | "teachers">("students");
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [newStudent, setNewStudent] = useState({
    name: "",
    grade: "",
    guardian: "",
    contact: "",
  });
  const [newTeacher, setNewTeacher] = useState({
    name: "",
    subject: "",
    contact: "",
  });
  const [newTask, setNewTask] = useState<{
    title: string;
    dueDate: string;
    priority: "low" | "medium" | "high";
  }>({
    title: "",
    dueDate: todayISO(),
    priority: "medium",
  });

  const attendanceForSelectedDate = useMemo(() => {
    return state.attendance.filter((record) => record.date === selectedDate);
  }, [state.attendance, selectedDate]);

  const studentAttendanceStats = useMemo(() => {
    const present = attendanceForSelectedDate.filter(
      (record) => record.entityType === "student" && record.status === "present",
    ).length;
    const absent = attendanceForSelectedDate.filter(
      (record) => record.entityType === "student" && record.status === "absent",
    ).length;
    const leave = attendanceForSelectedDate.filter(
      (record) => record.entityType === "student" && record.status === "leave",
    ).length;
    return { present, absent, leave };
  }, [attendanceForSelectedDate]);

  const teacherAttendanceStats = useMemo(() => {
    const present = attendanceForSelectedDate.filter(
      (record) => record.entityType === "teacher" && record.status === "present",
    ).length;
    const absent = attendanceForSelectedDate.filter(
      (record) => record.entityType === "teacher" && record.status === "absent",
    ).length;
    const leave = attendanceForSelectedDate.filter(
      (record) => record.entityType === "teacher" && record.status === "leave",
    ).length;
    return { present, absent, leave };
  }, [attendanceForSelectedDate]);

  const latestAttendance = useMemo(() => {
    return [...state.attendance]
      .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
      .slice(0, 6);
  }, [state.attendance]);

  const workingSet = selectedTab === "students" ? state.students : state.teachers;

  function updateAttendance(
    entityId: string,
    entityType: "student" | "teacher",
    status: AttendanceStatus,
  ) {
    setState((prev) => {
      const next: RanaHazirHaiState = JSON.parse(JSON.stringify(prev));
      const existingIndex = next.attendance.findIndex(
        (record) =>
          record.entityId === entityId &&
          record.entityType === entityType &&
          record.date === selectedDate,
      );

      const updatedRecord: AttendanceRecord = {
        id: existingIndex >= 0 ? next.attendance[existingIndex].id : crypto.randomUUID(),
        date: selectedDate,
        entityType,
        entityId,
        status,
        recordedAt: new Date().toISOString(),
      };

      if (existingIndex >= 0) {
        next.attendance[existingIndex] = updatedRecord;
      } else {
        next.attendance.push(updatedRecord);
      }

      return next;
    });
  }

  function addStudent() {
    if (!newStudent.name || !newStudent.grade) return;
    setState((prev) => ({
      ...prev,
      students: [
        ...prev.students,
        {
          id: crypto.randomUUID(),
          name: newStudent.name,
          grade: newStudent.grade,
          guardian: newStudent.guardian,
          contact: newStudent.contact,
          status: "active",
        },
      ],
    }));
    setNewStudent({ name: "", grade: "", guardian: "", contact: "" });
  }

  function addTeacher() {
    if (!newTeacher.name || !newTeacher.subject) return;
    setState((prev) => ({
      ...prev,
      teachers: [
        ...prev.teachers,
        {
          id: crypto.randomUUID(),
          name: newTeacher.name,
          subject: newTeacher.subject,
          contact: newTeacher.contact,
          status: "active",
        },
      ],
    }));
    setNewTeacher({ name: "", subject: "", contact: "" });
  }

  function addTask() {
    if (!newTask.title) return;
    const task: AdminTask = {
      id: crypto.randomUUID(),
      title: newTask.title,
      dueDate: newTask.dueDate,
      priority: newTask.priority,
      completed: false,
    };
    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    setNewTask({ title: "", dueDate: todayISO(), priority: "medium" });
  }

  function toggleTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task,
      ),
    }));
  }

  function removeTask(taskId: string) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
    }));
  }

  function resetDay(entityType: "student" | "teacher") {
    setState((prev) => ({
      ...prev,
      attendance: prev.attendance.filter(
        (record) => !(record.entityType === entityType && record.date === selectedDate),
      ),
    }));
  }

  if (!isHydrated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-emerald-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-500" />
          <p className="text-sm font-medium text-zinc-500">Rana Hazir Hai tayari kar raha hai...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-emerald-50/60 pb-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pt-12 lg:px-12">
        <header className="flex flex-col gap-6 rounded-3xl border border-indigo-100 bg-white/80 p-8 shadow-xl shadow-indigo-100/50 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-indigo-400">AI School Admin</p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
                Rana Hazir Hai
              </h1>
              <p className="mt-3 max-w-2xl text-base text-zinc-600">
                Aap ka digital administrative sahyogi. Daily attendance? Staff coordination? Fee reminders? Sab kuch schedule ke saath, ek click mein.
              </p>
            </div>
            <div className="flex items-center gap-4 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-2xl font-semibold text-white shadow-lg">
                RH
              </div>
              <div>
                <p className="text-sm font-semibold text-indigo-900">Today&apos;s Focus</p>
                <p className="text-xs text-indigo-600">Attendance, fee follow-ups & duty rota</p>
              </div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InsightCard
              title="Students Present"
              value={`${studentAttendanceStats.present}/${state.students.length}`}
              hint={`${studentAttendanceStats.absent} absent · ${studentAttendanceStats.leave} on leave`}
              tone="emerald"
            />
            <InsightCard
              title="Staff Present"
              value={`${teacherAttendanceStats.present}/${state.teachers.length}`}
              hint={`${teacherAttendanceStats.absent} absent · ${teacherAttendanceStats.leave} on leave`}
              tone="indigo"
            />
            <InsightCard
              title="Pending Tasks"
              value={`${state.tasks.filter((task) => !task.completed).length}`}
              hint={`${state.tasks.filter((task) => task.priority === "high" && !task.completed).length} high priority`}
              tone="amber"
            />
            <InsightCard
              title="Attendance Logged"
              value={`${attendanceForSelectedDate.length}`}
              hint={`For ${formatDate(selectedDate)}`}
              tone="slate"
            />
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-[2fr,1fr]">
          <Card>
            <CardHeader
              title="Daily Attendance Console"
              subtitle="Select date and mark attendance for students or staff"
              action={
                <div className="flex items-center gap-3">
                  <select
                    value={selectedTab}
                    onChange={(event) =>
                      setSelectedTab(event.target.value as "students" | "teachers")
                    }
                    className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="students">Students</option>
                    <option value="teachers">Teachers</option>
                  </select>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) => setSelectedDate(event.target.value)}
                    className="rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Button
                    variant="outline"
                    onClick={() => resetDay(selectedTab === "students" ? "student" : "teacher")}
                  >
                    Reset {selectedTab}
                  </Button>
                </div>
              }
            />
            <CardContent>
              <div className="grid gap-4">
                {workingSet.length === 0 ? (
                  <p className="text-sm text-zinc-500">No records yet. Start by adding entries below.</p>
                ) : (
                  workingSet.map((entry) => (
                    <AttendanceRow
                      key={entry.id}
                      name={"grade" in entry ? `${entry.name} · ${entry.grade}` : `${entry.name} · ${entry.subject}`}
                      identity={entry.id}
                      entityType={selectedTab === "students" ? "student" : "teacher"}
                      contact={entry.contact}
                      status={attendanceForSelectedDate.find(
                        (record) =>
                          record.entityId === entry.id &&
                          record.entityType === (selectedTab === "students" ? "student" : "teacher"),
                      )?.status}
                      onUpdate={updateAttendance}
                    />
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-8">
            <Card>
              <CardHeader
                title="Live Activity"
                subtitle="Recent logs captured by Rana Hazir Hai"
              />
              <CardContent>
                <div className="flex flex-col gap-4">
                  {latestAttendance.length === 0 ? (
                    <p className="text-sm text-zinc-500">No attendance history yet.</p>
                  ) : (
                    latestAttendance.map((record) => (
                      <div
                        key={record.id}
                        className="flex items-start justify-between gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/70 p-4 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-zinc-900">
                            {resolveName(record, state)}
                          </p>
                          <p className="text-xs text-zinc-500">
                            {record.entityType === "student" ? "Student" : "Staff"} · {formatDate(record.date)} ·
                            {" "}
                            {formatTime(record.recordedAt)}
                          </p>
                        </div>
                        <Badge variant={badgeForStatus(record.status)}>
                          {record.status.toUpperCase()}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="Automation Shortcuts" subtitle="Trigger ready-made routines" />
              <CardContent>
                <div className="flex flex-col gap-3 text-sm">
                  <AutomationRow
                    title="SMS Summary"
                    body="Send guardians a snapshot of today’s attendance."
                    hint="Draft prepared · Requires confirmation"
                  />
                  <AutomationRow
                    title="Staff Duty Rota"
                    body="Assign next week’s gate, assembly & recess duties."
                    hint="Uses attendance & availability data"
                  />
                  <AutomationRow
                    title="Fee Follow-up"
                    body="Generate defaulters list with phone numbers and dues."
                    hint="Pulls finance sheet & payment ledger"
                  />
                  <AutomationRow
                    title="Incident Log"
                    body="Log discipline or health incidents and notify stakeholders."
                    hint="Templates available · auto archive"
                  />
                </div>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-zinc-500">
                  Need a custom workflow? Rana Hazir Hai can adapt — share the outline and it will be saved for quick access.
                </p>
              </CardFooter>
            </Card>
          </div>
        </section>

        <section className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Student Registry"
              subtitle="Track grades, guardians and contact details"
              action={<Badge variant="outline">{state.students.length} students</Badge>}
            />
            <CardContent>
              <div className="space-y-4">
                {state.students.map((student) => (
                  <ProfileRow
                    key={student.id}
                    name={student.name}
                    description={`${student.grade} · Guardian: ${student.guardian || "—"}`}
                    contact={student.contact}
                    status={student.status}
                    accent="emerald"
                  />
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <AddStudentForm
                value={newStudent}
                onChange={setNewStudent}
                onSubmit={addStudent}
              />
            </CardFooter>
          </Card>

          <Card>
            <CardHeader
              title="Staff Directory"
              subtitle="Subjects, availability and rapid outreach"
              action={<Badge variant="outline">{state.teachers.length} staff</Badge>}
            />
            <CardContent>
              <div className="space-y-4">
                {state.teachers.map((teacher) => (
                  <ProfileRow
                    key={teacher.id}
                    name={teacher.name}
                    description={`${teacher.subject}`}
                    contact={teacher.contact}
                    status={teacher.status}
                    accent="indigo"
                  />
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <AddTeacherForm
                value={newTeacher}
                onChange={setNewTeacher}
                onSubmit={addTeacher}
              />
            </CardFooter>
          </Card>
        </section>

        <section className="grid gap-8 lg:grid-cols-[1.4fr,1fr]">
          <Card>
            <CardHeader
              title="Administrative Planner"
              subtitle="Organise fee cycles, events and compliance"
              action={<Badge variant="outline">{state.tasks.length} items</Badge>}
            />
            <CardContent>
              <div className="flex flex-col gap-4">
                {state.tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    onToggle={toggleTask}
                    onRemove={removeTask}
                  />
                ))}
              </div>
            </CardContent>
            <CardFooter>
              <AddTaskForm value={newTask} onChange={setNewTask} onSubmit={addTask} />
            </CardFooter>
          </Card>

          <Card>
            <CardHeader
              title="Attendance Insights"
              subtitle="Detect risk patterns across the week"
            />
            <CardContent>
              <AttendanceHeatMap
                students={state.students}
                teachers={state.teachers}
                attendance={state.attendance}
              />
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}

function AttendanceRow({
  name,
  identity,
  contact,
  entityType,
  status,
  onUpdate,
}: {
  name: string;
  identity: string;
  contact: string;
  entityType: "student" | "teacher";
  status?: AttendanceStatus;
  onUpdate: (entityId: string, entityType: "student" | "teacher", status: AttendanceStatus) => void;
}) {
  const badgeVariant = status ? badgeForStatus(status) : "outline";

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white/70 p-5 shadow-sm">
      <div className="flex items-center gap-4">
        <Avatar
          name={name}
          variant={entityType === "student" ? "emerald" : "indigo"}
        />
        <div>
          <p className="text-sm font-semibold text-zinc-900">{name}</p>
          <p className="text-xs text-zinc-500">{contact || "No contact"}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant={badgeVariant}>{status ? status.toUpperCase() : "PENDING"}</Badge>
        <Button
          variant="outline"
          onClick={() => onUpdate(identity, entityType, "present")}
        >
          Present
        </Button>
        <Button
          variant="ghost"
          className="text-rose-600 hover:text-rose-700"
          onClick={() => onUpdate(identity, entityType, "absent")}
        >
          Absent
        </Button>
        <Button
          variant="ghost"
          className="text-amber-600 hover:text-amber-700"
          onClick={() => onUpdate(identity, entityType, "leave")}
        >
          Leave
        </Button>
      </div>
    </div>
  );
}

function ProfileRow({
  name,
  description,
  contact,
  status,
  accent,
}: {
  name: string;
  description: string;
  contact: string;
  status: "active" | "inactive";
  accent: "emerald" | "indigo";
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white/70 p-4">
      <div className="flex items-center gap-4">
        <Avatar name={name} variant={accent === "emerald" ? "emerald" : "indigo"} />
        <div>
          <p className="text-sm font-semibold text-zinc-900">{name}</p>
          <p className="text-xs text-zinc-500">{description}</p>
        </div>
      </div>
      <div className="flex flex-col items-end text-right">
        <p className="text-xs text-zinc-500">{contact || "—"}</p>
        <span className={`mt-2 text-[11px] font-semibold uppercase tracking-wide ${status === "active" ? "text-emerald-500" : "text-zinc-400"}`}>
          {status}
        </span>
      </div>
    </div>
  );
}

function AddStudentForm({
  value,
  onChange,
  onSubmit,
}: {
  value: { name: string; grade: string; guardian: string; contact: string };
  onChange: (value: { name: string; grade: string; guardian: string; contact: string }) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Add student</p>
      <div className="grid gap-2 md:grid-cols-2">
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Full name"
          value={value.name}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Grade / Section"
          value={value.grade}
          onChange={(event) => onChange({ ...value, grade: event.target.value })}
        />
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Guardian name"
          value={value.guardian}
          onChange={(event) => onChange({ ...value, guardian: event.target.value })}
        />
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Contact number"
          value={value.contact}
          onChange={(event) => onChange({ ...value, contact: event.target.value })}
        />
      </div>
      <Button onClick={onSubmit} className="justify-self-start">
        Save Student
      </Button>
    </div>
  );
}

function AddTeacherForm({
  value,
  onChange,
  onSubmit,
}: {
  value: { name: string; subject: string; contact: string };
  onChange: (value: { name: string; subject: string; contact: string }) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Add staff</p>
      <div className="grid gap-2 md:grid-cols-2">
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Full name"
          value={value.name}
          onChange={(event) => onChange({ ...value, name: event.target.value })}
        />
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Subject / Role"
          value={value.subject}
          onChange={(event) => onChange({ ...value, subject: event.target.value })}
        />
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          placeholder="Contact number"
          value={value.contact}
          onChange={(event) => onChange({ ...value, contact: event.target.value })}
        />
      </div>
      <Button onClick={onSubmit} className="justify-self-start">
        Save Staff
      </Button>
    </div>
  );
}

function AddTaskForm({
  value,
  onChange,
  onSubmit,
}: {
  value: { title: string; dueDate: string; priority: "low" | "medium" | "high" };
  onChange: (value: { title: string; dueDate: string; priority: "low" | "medium" | "high" }) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="grid gap-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Add task</p>
      <div className="grid gap-3 md:grid-cols-6">
        <input
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm md:col-span-3"
          placeholder="Task title"
          value={value.title}
          onChange={(event) => onChange({ ...value, title: event.target.value })}
        />
        <select
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm md:col-span-2"
          value={value.priority}
          onChange={(event) =>
            onChange({ ...value, priority: event.target.value as "low" | "medium" | "high" })
          }
        >
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
        <input
          type="date"
          className="rounded-xl border border-zinc-200 px-4 py-2 text-sm"
          value={value.dueDate}
          onChange={(event) => onChange({ ...value, dueDate: event.target.value })}
        />
      </div>
      <Button onClick={onSubmit} className="justify-self-start">
        Save Task
      </Button>
    </div>
  );
}

function TaskRow({
  task,
  onToggle,
  onRemove,
}: {
  task: AdminTask;
  onToggle: (taskId: string) => void;
  onRemove: (taskId: string) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white/70 p-5 text-sm">
      <div>
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => onToggle(task.id)}
            className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500"
          />
          <p className={`font-semibold ${task.completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}>
            {task.title}
          </p>
        </div>
        <div className="mt-1 flex items-center gap-3 text-xs text-zinc-500">
          <Badge variant={priorityBadge(task.priority)}>{task.priority.toUpperCase()}</Badge>
          <span>Due {formatDate(task.dueDate)}</span>
        </div>
      </div>
      <Button variant="ghost" className="text-rose-500" onClick={() => onRemove(task.id)}>
        Remove
      </Button>
    </div>
  );
}

function AutomationRow({ title, body, hint }: { title: string; body: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-indigo-900">{title}</p>
          <p className="text-xs text-indigo-600">{body}</p>
        </div>
        <Button variant="ghost" className="text-indigo-600">
          Trigger
        </Button>
      </div>
      <p className="mt-2 text-[11px] uppercase tracking-wide text-indigo-400">{hint}</p>
    </div>
  );
}

function AttendanceHeatMap({
  students,
  teachers,
  attendance,
}: {
  students: Student[];
  teachers: Teacher[];
  attendance: AttendanceRecord[];
}) {
  const entries = [...students, ...teachers];
  const recentDays = Array.from({ length: 5 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - index);
    return date.toISOString().split("T")[0];
  }).reverse();

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-200">
      <table className="min-w-full divide-y divide-zinc-200 text-left text-sm">
        <thead className="bg-zinc-50">
          <tr>
            <th className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
              Name
            </th>
            {recentDays.map((date) => (
              <th key={date} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">
                {formatDate(date)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {entries.map((entry) => (
            <tr key={entry.id} className="bg-white/70">
              <td className="whitespace-nowrap px-4 py-3 font-medium text-zinc-800">
                {"grade" in entry ? `${entry.name}` : `${entry.name}`}
                <p className="text-xs text-zinc-400">
                  {"grade" in entry ? entry.grade : entry.subject}
                </p>
              </td>
              {recentDays.map((date) => {
                const record = attendance.find(
                  (item) =>
                    item.entityId === entry.id &&
                    item.date === date &&
                    item.entityType === ("grade" in entry ? "student" : "teacher"),
                );
                return (
                  <td key={`${entry.id}-${date}`} className="px-4 py-3">
                    <StatusDot status={record?.status} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusDot({ status }: { status?: AttendanceStatus }) {
  const palette = {
    present: "bg-emerald-500",
    absent: "bg-rose-500",
    leave: "bg-amber-500",
    pending: "bg-zinc-200",
  };

  return <span className={`inline-block h-3 w-3 rounded-full ${palette[status ?? "pending"]}`} />;
}

function InsightCard({
  title,
  value,
  hint,
  tone,
}: {
  title: string;
  value: string;
  hint: string;
  tone: "indigo" | "emerald" | "amber" | "slate";
}) {
  const tones = {
    indigo: {
      card: "border-indigo-100 bg-indigo-50/60",
      value: "text-indigo-600",
    },
    emerald: {
      card: "border-emerald-100 bg-emerald-50/60",
      value: "text-emerald-600",
    },
    amber: {
      card: "border-amber-100 bg-amber-50/60",
      value: "text-amber-600",
    },
    slate: {
      card: "border-slate-200 bg-slate-50/70",
      value: "text-slate-600",
    },
  } as const;

  return (
    <div className={`rounded-2xl border ${tones[tone].card} p-5 shadow-sm`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{title}</p>
      <p className={`mt-3 text-3xl font-bold ${tones[tone].value}`}>{value}</p>
      <p className="mt-2 text-xs text-zinc-500">{hint}</p>
    </div>
  );
}

function resolveName(record: AttendanceRecord, state: RanaHazirHaiState) {
  if (record.entityType === "student") {
    return state.students.find((student) => student.id === record.entityId)?.name ?? "Unknown Student";
  }
  return state.teachers.find((teacher) => teacher.id === record.entityId)?.name ?? "Unknown Staff";
}

function badgeForStatus(status: AttendanceStatus | undefined) {
  if (!status) return "outline" as const;
  switch (status) {
    case "present":
      return "success" as const;
    case "absent":
      return "danger" as const;
    case "leave":
      return "warning" as const;
    default:
      return "outline" as const;
  }
}

function priorityBadge(priority: AdminTask["priority"]) {
  switch (priority) {
    case "high":
      return "danger" as const;
    case "medium":
      return "warning" as const;
    case "low":
    default:
      return "outline" as const;
  }
}
