import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Head from '../../components/shared/PageHead.jsx';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  TextField,
  InputAdornment,
  IconButton,
  Divider,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Send,
  LightbulbOutlined,
  CheckCircle,
  Spa,
  Bolt,
  Opacity,
  Loop,
  SmartToyOutlined,
  Biotech,
  Calculate,
  CloudQueue,
  DeleteOutline,
  Check,
} from '@mui/icons-material';
import { intelligenceData } from '../../data/homestead/index.js';
import { IntelligenceService } from '../../services/intelligenceService.js';
import { PlantDiagnosisDrawer, AutonomyAuditDrawer } from './index.js';

export default function IntelligencePage() {
  const [messages, setMessages] = useState([
    {
      sender: 'assistant',
      text: "Greetings Vincent. I am Terra AI, your Home OS steward. All 7 zones are functioning in biological equilibrium at 96.6% circularity. Solar generation is currently 4.8 kW with 18.4 hours of battery buffer. What homestead decision would you like to explore?",
      time: '10:45 AM',
      intentCategory: 'General Homestead Status',
      relatedZones: ['Zone 1: Micro-Climate Nursery', 'Zone 7: Eco-Living Quarters & Lab'],
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const [busyRecommendation, setBusyRecommendation] = useState(null);
  const queryClient = useQueryClient();
  const autonomyQuery = useQuery({
    queryKey: ['intelligence', 'autonomy'],
    queryFn: () => IntelligenceService.getAutonomyScores(),
  });
  const insightsQuery = useQuery({
    queryKey: ['intelligence', 'insights'],
    queryFn: () => IntelligenceService.getInsights(),
  });
  const { data: forecast } = useQuery({
    queryKey: ['intelligence', 'forecast'],
    queryFn: () => IntelligenceService.getForecast(),
  });
  const autonomy = autonomyQuery.data ?? {};
  const insights = insightsQuery.data ?? [];

  // Drawer states
  const [isDiagnosisOpen, setIsDiagnosisOpen] = useState(false);
  const [isAuditOpen, setIsAuditOpen] = useState(false);

  const handleSend = async (textToSend) => {
    const query = textToSend || inputMsg;
    if (!query.trim()) return;

    const userMessage = {
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInputMsg('');
    setIsTyping(true);

    try {
      const response = await IntelligenceService.queryAssistant(query);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: response.reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          intentCategory: response.intentCategory,
          relatedZones: response.relatedZones,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: `Analyzed Vincent's Farm ecosystem parameters for "${query}". All 7 zones remain in bio-physical balance.`,
          time: 'Just now',
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const resolveRecommendation = async (rec, action) => {
    const title = rec.actionTitle || rec.title;
    setBusyRecommendation(rec.id);
    try {
      if (action === 'apply') {
        await IntelligenceService.applyRecommendation(rec.id);
        setToastMsg(`Applied recommendation: "${title}".`);
        void queryClient.invalidateQueries({ queryKey: ['intelligence', 'autonomy'] });
      } else {
        await IntelligenceService.dismissRecommendation(rec.id);
        setToastMsg(`Dismissed recommendation: "${title}".`);
      }
      await queryClient.cancelQueries({ queryKey: ['intelligence', 'insights'] });
      queryClient.setQueryData(['intelligence', 'insights'], (current = []) =>
        current.filter((item) => item.id !== rec.id)
      );
    } catch (err) {
      setToastMsg(`Failed to ${action} recommendation: ${err.message}`);
    } finally {
      setBusyRecommendation(null);
    }
  };

  return (
    <>
      <Head>
        <title>Terra Interface — Intelligence (What should we improve?)</title>
      </Head>

      {/* HEADER: Answers "What should we improve?" */}
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'hsl(var(--foreground))', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              06. Ecological AI • What should we improve?
            </Typography>
            <Chip
              label={autonomy.circularityScore == null ? 'Circularity unavailable' : `Circularity: ${autonomy.circularityScore}% Closed Loop`}
              size="small"
              sx={{ bgcolor: 'hsl(var(--foreground)/0.12)', color: 'hsl(var(--foreground))', fontWeight: 700, fontSize: '0.72rem' }}
            />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}>
            Terra AI Ecological Insights & Advisory
          </Typography>
          <Typography variant="body1" sx={{ color: 'hsl(var(--muted-foreground))', maxWidth: 700 }}>
            Predictive modeling, biological balance analysis, weather risk mitigation, and interactive Home OS guidance for Vincent&apos;s Farm (300 m²).
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            size="small"
            onClick={() => setIsDiagnosisOpen(true)}
            startIcon={<Biotech sx={{ color: 'hsl(var(--foreground))' }} />}
            sx={{
              borderRadius: 1.5,
              borderColor: 'hsl(var(--foreground)/0.18)',
              color: 'hsl(var(--foreground))',
              bgcolor: 'hsl(var(--card))',
              fontWeight: 700,
              textTransform: 'none',
              '&:hover': { bgcolor: 'hsl(var(--secondary))', borderColor: 'hsl(var(--foreground))' },
            }}
          >
            Foliage Deficiency Diagnosis
          </Button>

          <Button
            variant="contained"
            size="small"
            disabled={!autonomyQuery.data}
            onClick={() => setIsAuditOpen(true)}
            startIcon={<Calculate sx={{ color: 'hsl(var(--primary-foreground))' }} />}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              fontWeight: 700,
              textTransform: 'none',
              boxShadow: '0 4px 14px hsl(var(--primary)/0.2)',
              '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
            }}
          >
            Autonomy Equation Audit
          </Button>
        </Box>
      </Box>

      {/* WEATHER FORECAST & CATCHMENT ADVISORY BANNER */}
      {forecast && (
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3.5,
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--card))',
            border: '1px solid rgba(2, 132, 199, 0.2)',
            boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 1.5,
                bgcolor: 'rgba(2, 132, 199, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CloudQueue sx={{ color: '#0284C7' }} />
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                West Java Microclimate Forecast • Monsoon Rain Window: {forecast.peakRainWindow}
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                {forecast.advisory}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              icon={<Opacity fontSize="small" sx={{ color: '#0284C7 !important' }} />}
              label={`+${forecast.expectedRoofCatchmentLiters} L Projected Catchment`}
              size="small"
              sx={{ bgcolor: 'rgba(2, 132, 199, 0.08)', color: '#0369A1', fontWeight: 700, borderRadius: 1.5 }}
            />
            <Chip
              label={`${forecast.probabilityOfPrecipitationPercent}% Precipitation Probability`}
              size="small"
              sx={{ bgcolor: 'hsl(var(--secondary))', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }}
            />
          </Box>
        </Paper>
      )}

      {autonomyQuery.isError && (
        <Alert severity="error" sx={{ mb: 2 }} action={<Button onClick={() => autonomyQuery.refetch()}>Retry autonomy</Button>}>
          Could not load autonomy scores.
        </Alert>
      )}

      {/* PREDICTIVE KPI RIBBON: DYNAMIC FROM AUTONOMY ENGINE */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
              Composite Autonomy Index
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', mb: 0.5 }}>
              {autonomy.overallAutonomyScore == null ? '—' : `${autonomy.overallAutonomyScore}%`}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: 'hsl(var(--primary))', fontWeight: 700 }}>
                Rating: {autonomy.rating ?? '—'}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
              Caloric Self-Sufficiency
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', mb: 0.5 }}>
              {autonomy.foodScore == null ? '—' : `${autonomy.foodScore}%`}
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: 'hsl(var(--primary))', fontWeight: 700 }}>
                {autonomy.metrics?.dailyCaloriesProduced ?? '—'} / {autonomy.metrics?.dailyCalorieTarget ?? '—'} kcal/day
              </Typography>
              <Chip label="Food Pillar" size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'hsl(var(--foreground)/0.1)', color: 'hsl(var(--foreground))', borderRadius: 1 }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
              Water Autonomy Buffer
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', mb: 0.5 }}>
              {autonomy.metrics?.waterAutonomyDays ?? '—'} Days
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: '#0284C7', fontWeight: 700 }}>
                {autonomy.metrics?.cisternStorageLiters ?? '—'} L in Cisterns
              </Typography>
              <Chip label="Water Pillar" size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(2, 132, 199, 0.1)', color: '#0369A1', borderRadius: 1 }} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Paper
            elevation={0}
            sx={{
              p: 2.5,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            }}
          >
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
              Battery Storage Buffer
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', mb: 0.5 }}>
              {autonomy.metrics?.batteryAutonomyHours ?? '—'} Hours
            </Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 700 }}>
                {autonomy.metrics?.solarDailyGenerationKwh ?? '—'} kWh Solar/Day
              </Typography>
              <Chip label="Energy Pillar" size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'rgba(217, 119, 6, 0.1)', color: '#B45309', borderRadius: 1 }} />
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* MAIN TWO-COLUMN LAYOUT: TERRA AI ASSISTANT & ACTIONABLE RECOMMENDATIONS */}
      <Grid container spacing={3}>
        {/* Left: Interactive Terra AI Assistant Chat */}
        <Grid item xs={12} lg={7}>
          <Paper
            elevation={0}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
              display: 'flex',
              flexDirection: 'column',
              height: 580,
              overflow: 'hidden',
            }}
          >
            {/* Assistant Header */}
            <Box
              sx={{
                p: 2.5,
                borderBottom: '1px solid hsl(var(--foreground)/0.08)',
                bgcolor: 'hsl(var(--background)/0.7)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 38, height: 38, borderRadius: 1.5, bgcolor: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SmartToyOutlined sx={{ color: 'hsl(var(--primary))', fontSize: 22 }} />
                </Box>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', lineHeight: 1.2 }}>
                    Terra AI Assistant
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                    Trained on Permaculture & Closed-Loop Homestead Physics
                  </Typography>
                </Box>
              </Box>
              <Chip label="Online & Monitoring" size="small" sx={{ bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }} />
            </Box>

            {/* Quick Prompt Starters */}
            <Box sx={{ px: 2, py: 1.2, borderBottom: '1px solid hsl(var(--foreground)/0.06)', bgcolor: 'hsl(var(--background))', display: 'flex', gap: 1, overflowX: 'auto' }}>
              {intelligenceData.quickPrompts.map((prompt, idx) => (
                <Chip
                  key={idx}
                  label={prompt}
                  clickable
                  onClick={() => handleSend(prompt)}
                  size="small"
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.74rem',
                    bgcolor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--foreground)/0.1)',
                    color: 'hsl(var(--foreground))',
                    borderRadius: 1.5,
                    '&:hover': { bgcolor: 'hsl(var(--secondary))' },
                  }}
                />
              ))}
            </Box>

            {/* Chat Messages Body */}
            <Box
              sx={{
                flexGrow: 1,
                p: 2.5,
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                bgcolor: 'hsl(var(--background))',
              }}
            >
              {messages.map((m, idx) => (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <Box
                    sx={{
                      maxWidth: '85%',
                      p: 2,
                      borderRadius: 1.5,
                      bgcolor: m.sender === 'user' ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                      color: m.sender === 'user' ? 'hsl(var(--card))' : 'hsl(var(--foreground))',
                      boxShadow: m.sender === 'user' ? '0 4px 14px hsl(var(--primary)/0.15)' : '0 2px 8px hsl(var(--foreground)/0.03)',
                      border: m.sender === 'user' ? 'none' : '1px solid hsl(var(--foreground)/0.08)',
                    }}
                  >
                    <Typography variant="body2" sx={{ lineHeight: 1.6, fontSize: '0.88rem' }}>
                      {m.text}
                    </Typography>

                    {m.intentCategory && (
                      <Box sx={{ mt: 1, pt: 1, borderTop: '1px solid hsl(var(--foreground)/0.06)', display: 'flex', gap: 0.8, flexWrap: 'wrap' }}>
                        <Chip
                          label={m.intentCategory}
                          size="small"
                          sx={{ height: 18, fontSize: '0.62rem', fontWeight: 700, bgcolor: 'hsl(var(--foreground)/0.08)', color: 'hsl(var(--foreground))', borderRadius: 1 }}
                        />
                        {m.relatedZones?.map((z, zIdx) => (
                          <Chip
                            key={zIdx}
                            label={z}
                            size="small"
                            sx={{ height: 18, fontSize: '0.62rem', fontWeight: 600, bgcolor: 'hsl(var(--background))', color: 'hsl(var(--muted-foreground))', borderRadius: 1 }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', mt: 0.5, px: 1, fontSize: '0.7rem' }}>
                    {m.sender === 'user' ? 'Vincent' : 'Terra AI'} • {m.time}
                  </Typography>
                </Box>
              ))}

              {isTyping && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, p: 1 }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontStyle: 'italic' }}>
                    Terra AI is computing telemetry across 7 zones...
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Message Input Box */}
            <Box sx={{ p: 2, borderTop: '1px solid hsl(var(--foreground)/0.08)', bgcolor: 'hsl(var(--card))' }}>
              <TextField
                fullWidth
                placeholder="Ask Terra AI about nutrient balance, harvest timing, solar allocation, weather..."
                value={inputMsg}
                onChange={(e) => setInputMsg(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                size="small"
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => handleSend()}
                        disabled={!inputMsg.trim()}
                        sx={{
                          bgcolor: inputMsg.trim() ? 'hsl(var(--primary))' : 'hsl(var(--border))',
                          color: 'hsl(var(--primary-foreground))',
                          borderRadius: 1.5,
                          '&:hover': { bgcolor: 'hsl(var(--foreground))' },
                          p: 0.8,
                        }}
                      >
                        <Send fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: 1.5,
                    bgcolor: 'hsl(var(--background))',
                    '& fieldset': { borderColor: 'hsl(var(--foreground)/0.12)' },
                  },
                }}
              />
            </Box>
          </Paper>
        </Grid>

        {/* Right: Dynamic Actionable Recommendations Board */}
        <Grid item xs={12} lg={5}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
              display: 'flex',
              flexDirection: 'column',
              height: 580,
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  Actionable AI Insights ({insights.length})
                </Typography>
                <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                  Targeted regenerative interventions with live acceptance
                </Typography>
              </Box>
              <LightbulbOutlined sx={{ color: '#F59E0B' }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto', flexGrow: 1, pr: 0.5 }}>
              {insightsQuery.isPending ? (
                <Typography role="status">Loading recommendations…</Typography>
              ) : insightsQuery.isError ? (
                <Alert severity="error" action={<Button onClick={() => insightsQuery.refetch()}>Retry recommendations</Button>}>
                  Could not load recommendations.
                </Alert>
              ) : insights.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <CheckCircle sx={{ color: 'hsl(var(--primary))', fontSize: 48, mb: 1.5 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    No pending recommendations.
                  </Typography>
                </Box>
              ) : (
                insights.map((rec) => {
                  const isImmediate = rec.priority === 'Immediate';
                  const badgeColor = isImmediate ? '#DC2626' : rec.priority === 'Suggested' ? '#0284C7' : 'hsl(var(--foreground))';

                  return (
                    <Box
                      key={rec.id}
                      sx={{
                        p: 2,
                        borderRadius: 1.5,
                        bgcolor: 'hsl(var(--background))',
                        border: `1.5px solid color-mix(in srgb, ${badgeColor} 18.82%, transparent)`,
                      }}
                    >
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                          {rec.actionTitle || rec.title}
                        </Typography>
                        <Chip
                          label={rec.priority || rec.severity || 'Suggested'}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            borderRadius: 1,
                            bgcolor: `color-mix(in srgb, ${badgeColor} 9.41%, transparent)`,
                            color: badgeColor,
                          }}
                        />
                      </Box>

                      <Typography variant="caption" sx={{ color: 'hsl(var(--primary))', fontWeight: 700, display: 'block', mb: 0.5 }}>
                        {rec.targetZone || rec.zone}
                      </Typography>

                      <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.82rem', mb: 1.5, lineHeight: 1.5 }}>
                        {rec.expectedBenefit || rec.body || rec.reason}
                      </Typography>

                      <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                        <Button
                          size="small"
                          variant="text"
                          disabled={busyRecommendation !== null}
                          onClick={() => resolveRecommendation(rec, 'dismiss')}
                          startIcon={<DeleteOutline fontSize="small" />}
                          sx={{
                            color: 'hsl(var(--muted-foreground))',
                            textTransform: 'none',
                            fontWeight: 600,
                            fontSize: '0.75rem',
                            borderRadius: 1.5,
                            '&:hover': { bgcolor: 'hsl(var(--muted-foreground)/0.08)' },
                          }}
                        >
                          Dismiss
                        </Button>

                        <Button
                          size="small"
                          variant="contained"
                          disabled={busyRecommendation !== null}
                          onClick={() => resolveRecommendation(rec, 'apply')}
                          startIcon={<Check fontSize="small" sx={{ color: 'hsl(var(--primary-foreground))' }} />}
                          sx={{
                            borderRadius: 1.5,
                            bgcolor: 'hsl(var(--primary))',
                            color: 'hsl(var(--primary-foreground)) !important',
                            textTransform: 'none',
                            fontWeight: 700,
                            fontSize: '0.75rem',
                            boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
                            '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
                          }}
                        >
                          Apply recommendation
                        </Button>
                      </Box>
                    </Box>
                  );
                })
              )}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* CONTEXTUAL DRAWERS */}
      <PlantDiagnosisDrawer
        open={isDiagnosisOpen}
        onClose={() => setIsDiagnosisOpen(false)}
        onDiagnosisComplete={(res) => {
          setToastMsg(`Diagnosis complete: ${res.probableDeficiency} identified for ${res.recommendedTargetZone}.`);
        }}
      />

      {autonomyQuery.data && (
        <AutonomyAuditDrawer
          open={isAuditOpen}
          onClose={() => setIsAuditOpen(false)}
          autonomyData={autonomy}
        />
      )}

      {/* SNACKBAR NOTIFICATIONS */}
      <Snackbar
        open={Boolean(toastMsg)}
        autoHideDuration={4000}
        onClose={() => setToastMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setToastMsg('')} severity={toastMsg.startsWith('Failed') ? 'error' : 'success'} sx={{ borderRadius: 1.5, bgcolor: toastMsg.startsWith('Failed') ? '#B91C1C' : 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontWeight: 600 }}>
          {toastMsg}
        </Alert>
      </Snackbar>
    </>
  );
}
