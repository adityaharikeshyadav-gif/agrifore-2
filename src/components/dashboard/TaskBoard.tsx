import { useState } from 'react';
import { FarmTask, TaskPriority, TaskStatus } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  ListTodo,
  MapPin,
  Plus,
  Trash2,
  User,
} from 'lucide-react';

interface TaskBoardProps {
  tasks: FarmTask[];
  fields: string[];
  onCreateTask: (task: Partial<FarmTask>) => Promise<void>;
  onUpdateStatus: (id: string, status: TaskStatus) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
}

const COLUMNS: { key: TaskStatus; label: string; dotColor: string; bgTint: string }[] = [
  { key: 'planned', label: 'Planned', dotColor: 'bg-slate-400', bgTint: 'bg-slate-50/80' },
  { key: 'in_progress', label: 'In Progress', dotColor: 'bg-amber-500', bgTint: 'bg-amber-50/50' },
  { key: 'completed', label: 'Completed', dotColor: 'bg-emerald-600', bgTint: 'bg-emerald-50/50' },
  { key: 'overdue', label: 'Overdue', dotColor: 'bg-rose-500', bgTint: 'bg-rose-50/50' },
];

const PRIORITY_STYLES: Record<TaskPriority, string> = {
  high: 'bg-rose-100 text-rose-700 border-rose-200',
  medium: 'bg-amber-100 text-amber-700 border-amber-200',
  low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
};

export function TaskBoard({
  tasks,
  fields,
  onCreateTask,
  onUpdateStatus,
  onDeleteTask,
}: TaskBoardProps) {
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Irrigation');
  const [field, setField] = useState(fields[0] || 'North Valley Plot A');
  const [assignee, setAssignee] = useState('Marcus Chen');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));

  const filteredTasks = tasks.filter(
    (t) => filterPriority === 'all' || t.priority === filterPriority
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await onCreateTask({
      title: title.trim(),
      category,
      field,
      assignee,
      priority,
      status: 'planned',
      dueDate,
    });
    setTitle('');
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Operations & Task Board</h2>
          <p className="text-sm text-slate-500">
            Track field scouting, irrigation, fertilization, and equipment maintenance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={filterPriority} onValueChange={setFilterPriority}>
            <SelectTrigger className="w-[150px] bg-white">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value="high">High Priority</SelectItem>
              <SelectItem value="medium">Medium Priority</SelectItem>
              <SelectItem value="low">Low Priority</SelectItem>
            </SelectContent>
          </Select>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-[#1B4332] hover:bg-[#143326] text-white">
                <Plus className="mr-2 h-4 w-4" />
                New Task
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Farm Operation Task</DialogTitle>
                <DialogDescription>
                  Assign a new task to your field team.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="task-title">Task Title</Label>
                  <Input
                    id="task-title"
                    placeholder="e.g., Check soil moisture sensors"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Irrigation">Irrigation</SelectItem>
                        <SelectItem value="Fertilization">Fertilization</SelectItem>
                        <SelectItem value="Scouting">Scouting</SelectItem>
                        <SelectItem value="Equipment">Equipment</SelectItem>
                        <SelectItem value="Soil Health">Soil Health</SelectItem>
                        <SelectItem value="Maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={priority}
                      onValueChange={(v) => setPriority(v as TaskPriority)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Field / Plot</Label>
                    <Select value={field} onValueChange={setField}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {(fields.length ? fields : ['North Valley Plot A']).map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="task-assignee">Assignee</Label>
                    <Input
                      id="task-assignee"
                      value={assignee}
                      onChange={(e) => setAssignee(e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="task-due">Due Date</Label>
                  <Input
                    id="task-due"
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                  />
                </div>
                <DialogFooter>
                  <Button type="submit" className="bg-[#1B4332] hover:bg-[#143326] text-white">
                    Create Task
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.key);
          return (
            <div
              key={col.key}
              className={`rounded-xl border border-slate-200/80 p-3.5 ${col.bgTint} flex flex-col gap-3 min-h-[380px]`}
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                  <span className="font-semibold text-sm text-slate-800">{col.label}</span>
                </div>
                <Badge variant="secondary" className="bg-white text-slate-700 font-medium">
                  {colTasks.length}
                </Badge>
              </div>

              <div className="space-y-2.5 flex-1">
                {colTasks.map((task) => (
                  <Card
                    key={task.id}
                    className="bg-white border-slate-200/80 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <CardHeader className="p-3.5 pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <Badge
                          variant="outline"
                          className={`text-[11px] capitalize ${PRIORITY_STYLES[task.priority]}`}
                        >
                          {task.priority}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-slate-400 hover:text-rose-600"
                          onClick={() => onDeleteTask(task.id)}
                          title="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <CardTitle className="text-sm font-semibold text-slate-900 leading-snug pt-1">
                        {task.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3.5 pt-0 space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{task.field}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <User className="h-3.5 w-3.5" />
                          {task.assignee}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {task.dueDate}
                        </span>
                      </div>

                      <div className="pt-2 border-t border-slate-100">
                        <Select
                          value={task.status}
                          onValueChange={(v) => onUpdateStatus(task.id, v as TaskStatus)}
                        >
                          <SelectTrigger className="h-7 text-xs bg-slate-50">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="planned">
                              <span className="flex items-center gap-1.5">
                                <ListTodo className="h-3 w-3" /> Planned
                              </span>
                            </SelectItem>
                            <SelectItem value="in_progress">
                              <span className="flex items-center gap-1.5">
                                <Clock className="h-3 w-3 text-amber-600" /> In Progress
                              </span>
                            </SelectItem>
                            <SelectItem value="completed">
                              <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-3 w-3 text-emerald-600" /> Completed
                              </span>
                            </SelectItem>
                            <SelectItem value="overdue">
                              <span className="flex items-center gap-1.5">
                                <AlertCircle className="h-3 w-3 text-rose-600" /> Overdue
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {colTasks.length === 0 && (
                  <div className="text-center py-8 text-xs text-slate-400">
                    No tasks in {col.label.toLowerCase()}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
