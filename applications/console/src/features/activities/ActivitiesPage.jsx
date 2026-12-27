import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiClient } from '../../services/apiClient.js';
import Head from '../../components/shared/PageHead.jsx';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  Checkbox,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Snackbar,
  Alert,
  Divider,
  IconButton,
  TablePagination
} from '@mui/material';
import {
  CheckCircleOutline,
  CheckCircle,
  Add,
  EventNote,
  History,
  Schedule,
  PriorityHigh,
  Spa,
  SetMeal,
  Egg,
  Yard,
  Bolt
} from '@mui/icons-material';
import { activitiesData } from '../../data/homestead/index.js';

export default function ActivitiesPage() {
  const queryClient = useQueryClient();
  const list = useQuery({
    queryKey: ['work-orders'],
    queryFn: async () => {
      try {
        return await ApiClient.get('/activities/tasks');
      } catch (err) {
        if (ApiClient.isDemoMode()) return activitiesData.todayTasks ?? [];
        throw err;
      }
    },
  });
  const tasks = list.data ?? [];
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [domainFilter, setDomainFilter] = useState('All');
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [taskPage, setTaskPage] = useState(0);
  const [taskRowsPerPage, setTaskRowsPerPage] = useState(5);

  // New task form state
  const [taskForm, setTaskForm] = useState({
    title: '',
    time: '14:00',
    zone: 'Zone 4: Permaculture Beds',
    domain: 'Cultivation',
    priority: 'Medium',
    duration: '20 min',
    notes: '',
  });

  async function save(action, success) {
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await action();
      await list.refetch();
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      success();
    } catch (cause) { setError(cause.message); }
    finally { setSaving(false); }
  }

  const handleToggleTask = id => save(
    () => ApiClient.patch('/activities/tasks/' + id + '/toggle', {}),
    () => setToastMsg('Task updated.')
  );
  const handleAddTaskSubmit = event => {
    event.preventDefault();
    save(() => ApiClient.post('/activities/tasks', taskForm), () => {
      setAddTaskOpen(false);
      setTaskForm({ ...taskForm, title: '', notes: '' });
      setToastMsg('Task scheduled.');
    });
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progressPercent = Math.round((completedCount / (totalCount || 1)) * 100);

  const filteredTasks = domainFilter === 'All'
    ? tasks
    : tasks.filter(t => t.domain.toLowerCase() === domainFilter.toLowerCase());

  return (
    <>
      {(error || list.error) && <Alert severity="error">{error || list.error.message}</Alert>}
      <Head>
        <title>Terra Interface — Activities (What needs to be done?)</title>
      </Head>

      {/* HEADER: Answers "What needs to be done?" */}
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'hsl(var(--primary))', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              05. Operations • What needs to be done?
            </Typography>
            <Chip
              label={`${completedCount} of ${totalCount} Done (${progressPercent}%)`}
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', fontWeight: 700, fontSize: '0.72rem' }}
            />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}>
            Daily Homestead Tasks & Weekly Schedule
          </Typography>
          <Typography variant="body1" sx={{ color: 'hsl(var(--muted-foreground))', maxWidth: 700 }}>
            Structured biological stewardship routines, automated triggers, feeding cycles, and weekly regenerative farm chores for Vincent's Farm.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={() => setAddTaskOpen(true)}
          startIcon={<Add sx={{ color: 'hsl(var(--primary-foreground))' }} />}
          sx={{
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--primary))',
            color: 'hsl(var(--primary-foreground)) !important',
            fontWeight: 700,
            fontSize: '0.85rem',
            textTransform: 'none',
            boxShadow: '0 4px 14px hsl(var(--primary)/0.2)',
            '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' }
          }}
        >
          Add Task
        </Button>
      </Box>

      {/* DAILY PROGRESS RIBBON */}
      <Paper
        elevation={0}
        sx={{
          p: 2.5,
          borderRadius: 1.5,
          bgcolor: 'hsl(var(--card))',
          border: '1px solid hsl(var(--foreground)/0.1)',
          boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
          mb: 3.5,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, flexWrap: 'wrap', gap: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CheckCircle sx={{ color: 'hsl(var(--primary))', fontSize: 24 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
              Today's Farm Stewardship Progress
            </Typography>
          </Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
            {completedCount} Completed / {tasks.filter(t => !t.completed).length} Remaining
          </Typography>
        </Box>

        <LinearProgress
          variant="determinate"
          value={progressPercent}
          sx={{
            height: 8,
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--foreground)/0.08)',
            '& .MuiLinearProgress-bar': { bgcolor: 'hsl(var(--primary))', borderRadius: 1.5 }
          }}
        />
      </Paper>

      {/* DOMAIN FILTER BAR */}
      <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 1, mb: 3 }}>
        {['All', 'Aquaculture', 'Livestock', 'Cultivation', 'Infrastructure', 'Regenerative'].map((domain) => (
          <Chip
            key={domain}
            label={domain}
            clickable
            onClick={() => {
              setDomainFilter(domain);
              setTaskPage(0);
            }}
            sx={{
              fontWeight: 700,
              fontSize: '0.8rem',
              borderRadius: 1.5,
              px: 1,
              bgcolor: domainFilter === domain ? 'hsl(var(--primary))' : 'hsl(var(--card))',
              color: domainFilter === domain ? 'hsl(var(--card))' : 'hsl(var(--muted-foreground))',
              border: `1px solid ${domainFilter === domain ? 'hsl(var(--primary))' : 'hsl(var(--foreground)/0.12)'}`,
              '&:hover': { bgcolor: domainFilter === domain ? 'hsl(var(--foreground))' : 'hsl(var(--secondary))' }
            }}
          />
        ))}
      </Box>

      {/* TASKS LIST & WEEKLY SCHEDULE GRID */}
      <Grid container spacing={3}>
        {/* Left: Today's Tasks List with Interactive Checkbox */}
        <Grid item xs={12} lg={7}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                Today's Chronological Schedule
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                Click checkbox to log completion
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {filteredTasks
                .slice(taskPage * taskRowsPerPage, taskPage * taskRowsPerPage + taskRowsPerPage)
                .map((task) => (
                <Box
                  key={task.id}
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: task.completed ? 'rgba(240, 248, 242, 0.6)' : 'hsl(var(--background))',
                    border: `1.5px solid ${task.completed ? 'hsl(var(--primary)/0.25)' : 'hsl(var(--foreground)/0.08)'}`,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Checkbox disabled={saving}
                    checked={task.completed}
                    onChange={() => handleToggleTask(task.id)}
                    sx={{
                      color: 'hsl(var(--primary))',
                      p: 0.5,
                      '&.Mui-checked': { color: 'hsl(var(--primary))' }
                    }}
                  />

                  <Box sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 0.5, mb: 0.5 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 800,
                          color: task.completed ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))',
                          textDecoration: task.completed ? 'line-through' : 'none',
                          fontSize: '0.92rem',
                        }}
                      >
                        {task.title}
                      </Typography>
                      <Chip
                        label={task.priority}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '0.65rem',
                          fontWeight: 800,
                          borderRadius: 1,
                          bgcolor: task.priority === 'High' ? 'rgba(220,38,38,0.1)' : 'rgba(217,119,6,0.1)',
                          color: task.priority === 'High' ? '#DC2626' : '#D97706',
                        }}
                      />
                    </Box>

                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
                      🕒 {task.time} • ⏱️ {task.duration} • 📍 {task.zone}
                    </Typography>

                    <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.8rem' }}>
                      {task.notes}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>

            <TablePagination
              component="div"
              count={filteredTasks.length}
              page={taskPage}
              onPageChange={(e, newPage) => setTaskPage(newPage)}
              rowsPerPage={taskRowsPerPage}
              onRowsPerPageChange={(e) => {
                setTaskRowsPerPage(parseInt(e.target.value, 10));
                setTaskPage(0);
              }}
              rowsPerPageOptions={[5, 10, 15]}
            />
          </Paper>
        </Grid>

        {/* Right: Weekly Schedule & Routine Chores */}
        <Grid item xs={12} lg={5}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  Weekly Stewardship Schedule
                </Typography>
                <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                  Recurring farm operations throughout the 7 days
                </Typography>
              </Box>
              <Schedule sx={{ color: 'hsl(var(--primary))' }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {activitiesData.weeklyChoreSchedule.map((chore, idx) => (
                <Box
                  key={idx}
                  sx={{
                    p: 1.8,
                    borderRadius: 1.5,
                    bgcolor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--foreground)/0.06)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                      {chore.day}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                      {chore.focus}
                    </Typography>
                  </Box>
                  <Chip
                    label={`${chore.tasksCount} Chores`}
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      borderRadius: 1,
                      bgcolor: 'hsl(var(--foreground)/0.08)',
                      color: 'hsl(var(--foreground))'
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* EMBEDDED MODAL: ADD ACTIVITY / TASK */}
      <Dialog
        open={addTaskOpen}
        onClose={() => setAddTaskOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 1.5, p: 1.5, bgcolor: 'hsl(var(--card))' } }}
      >
        <DialogTitle>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
            Schedule New Homestead Activity
          </Typography>
          <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
            Add manual or automated task to Vincent's Farm schedule.
          </Typography>
        </DialogTitle>
        <form onSubmit={handleAddTaskSubmit}>
          <DialogContent>
            {error && <Alert severity="error">{error}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  required
                  label="Activity Description"
                  placeholder="e.g. Inspect biochar retort, clean first-flush vortex"
                  value={taskForm.title}
                  onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Scheduled Time"
                  type="time" required
                  value={taskForm.time}
                  onChange={(e) => setTaskForm({ ...taskForm, time: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Estimated Duration"
                  placeholder="e.g. 20 min"
                  value={taskForm.duration}
                  onChange={(e) => setTaskForm({ ...taskForm, duration: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Target Zone"
                  value={taskForm.zone}
                  onChange={(e) => setTaskForm({ ...taskForm, zone: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                >
                  <MenuItem value="Zone 1: Micro-Greenhouse">Zone 1: Micro-Greenhouse</MenuItem>
                  <MenuItem value="Zone 2: Aquaponics">Zone 2: Aquaponics Pond</MenuItem>
                  <MenuItem value="Zone 3: Poultry Hub">Zone 3: Poultry & BSF</MenuItem>
                  <MenuItem value="Zone 4: Permaculture Beds">Zone 4: Permaculture Beds</MenuItem>
                  <MenuItem value="Zone 5: Solar Array">Zone 5: Solar Array</MenuItem>
                  <MenuItem value="Zone 6: Water Catchment">Zone 6: Water Catchment</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  select
                  label="Domain Category"
                  value={taskForm.domain}
                  onChange={(e) => setTaskForm({ ...taskForm, domain: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                >
                  <MenuItem value="Aquaculture">Aquaculture</MenuItem>
                  <MenuItem value="Livestock">Livestock</MenuItem>
                  <MenuItem value="Cultivation">Cultivation</MenuItem>
                  <MenuItem value="Infrastructure">Infrastructure</MenuItem>
                  <MenuItem value="Regenerative">Regenerative</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  multiline
                  rows={2}
                  label="Specific Notes & Instructions"
                  placeholder="Feed type, probe threshold, target bed number..."
                  value={taskForm.notes}
                  onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <Button onClick={() => setAddTaskOpen(false)} sx={{ color: 'hsl(var(--muted-foreground))', textTransform: 'none', fontWeight: 600 }}>
              Cancel
            </Button>
            <Button
              type="submit" disabled={saving}
              variant="contained"
              sx={{ bgcolor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground)) !important', borderRadius: 1.5, px: 3, textTransform: 'none', fontWeight: 700, boxShadow: '0 2px 8px hsl(var(--primary)/0.2)', '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' } }}
            >
              Add Activity
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar
        open={Boolean(toastMsg)}
        autoHideDuration={4000}
        onClose={() => setToastMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setToastMsg('')} severity="success" sx={{ borderRadius: 1.5, bgcolor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontWeight: 600 }}>
          {toastMsg}
        </Alert>
      </Snackbar>
    </>
  );
}
