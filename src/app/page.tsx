"use client";

import { useState, useMemo, useEffect } from "react";
import { Cron } from "croner";

const PRESETS = [
  { label: "Every minute", cron: "* * * * *" },
  { label: "Every 5 minutes", cron: "*/5 * * * *" },
  { label: "Every hour", cron: "0 * * * *" },
  { label: "Every day at midnight", cron: "0 0 * * *" },
  { label: "Every day at 9am", cron: "0 9 * * *" },
  { label: "Every Monday at 9am", cron: "0 9 * * 1" },
  { label: "Every weekday at 9am", cron: "0 9 * * 1-5" },
  { label: "First day of month", cron: "0 0 1 * *" },
  { label: "Every Sunday at 6pm", cron: "0 18 * * 0" },
];

const MINUTE_OPTIONS = ["*", "0", "15", "30", "45", "*/5", "*/10", "*/15"];
const HOUR_OPTIONS = ["*", "0", "6", "9", "12", "18", "*/2", "*/6"];
const DAY_OPTIONS = ["*", "1", "15", "*/2"];
const MONTH_OPTIONS = ["*", "1", "6", "*/3"];
const WEEKDAY_OPTIONS = [
  { value: "*", label: "Every day" },
  { value: "1-5", label: "Weekdays" },
  { value: "0,6", label: "Weekends" },
  { value: "0", label: "Sunday" },
  { value: "1", label: "Monday" },
  { value: "2", label: "Tuesday" },
  { value: "3", label: "Wednesday" },
  { value: "4", label: "Thursday" },
  { value: "5", label: "Friday" },
  { value: "6", label: "Saturday" },
];

export default function CronBuilder() {
  const [minute, setMinute] = useState("0");
  const [hour, setHour] = useState("9");
  const [day, setDay] = useState("*");
  const [month, setMonth] = useState("*");
  const [weekday, setWeekday] = useState("1-5");
  const [timezone, setTimezone] = useState("UTC");
  const [savedExpressions, setSavedExpressions] = useState<string[]>([]);

  const cronExpression = `${minute} ${hour} ${day} ${month} ${weekday}`;

  useEffect(() => {
    // Load saved expressions from localStorage
    const saved = localStorage.getItem("savedCrons");
    if (saved) {
      setSavedExpressions(JSON.parse(saved));
    }
    // Get user timezone
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  const analysis = useMemo(() => {
    try {
      const cron = new Cron(cronExpression, { timezone });
      const nextRuns = [];
      let nextDate = cron.nextRun();
      for (let i = 0; i < 5 && nextDate; i++) {
        nextRuns.push(nextDate);
        nextDate = cron.nextRun(new Date(nextDate.getTime() + 1000));
      }

      // Generate human-readable description
      let description = "Runs ";

      // Minute
      if (minute === "*") description += "every minute";
      else if (minute.startsWith("*/")) description += `every ${minute.slice(2)} minutes`;
      else description += `at minute ${minute}`;

      // Hour
      if (hour === "*") description += ", every hour";
      else if (hour.startsWith("*/")) description += `, every ${hour.slice(2)} hours`;
      else description += ` past ${hour}:00`;

      // Day
      if (day !== "*") {
        if (day.startsWith("*/")) description += `, every ${day.slice(2)} days`;
        else description += `, on day ${day}`;
      }

      // Month
      if (month !== "*") {
        if (month.startsWith("*/")) description += `, every ${month.slice(2)} months`;
        else description += `, in month ${month}`;
      }

      // Weekday
      if (weekday === "1-5") description += ", on weekdays";
      else if (weekday === "0,6") description += ", on weekends";
      else if (weekday !== "*") {
        const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        description += `, on ${days[parseInt(weekday)] || weekday}`;
      }

      return {
        valid: true,
        description,
        nextRuns,
      };
    } catch {
      return {
        valid: false,
        description: "Invalid cron expression",
        nextRuns: [],
      };
    }
  }, [cronExpression, timezone, minute, hour, day, month, weekday]);

  const loadPreset = (preset: { cron: string }) => {
    const parts = preset.cron.split(" ");
    setMinute(parts[0]);
    setHour(parts[1]);
    setDay(parts[2]);
    setMonth(parts[3]);
    setWeekday(parts[4]);
  };

  const saveCron = () => {
    if (!savedExpressions.includes(cronExpression)) {
      const updated = [...savedExpressions, cronExpression];
      setSavedExpressions(updated);
      localStorage.setItem("savedCrons", JSON.stringify(updated));
    }
  };

  const removeSaved = (expr: string) => {
    const updated = savedExpressions.filter((e) => e !== expr);
    setSavedExpressions(updated);
    localStorage.setItem("savedCrons", JSON.stringify(updated));
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  // Export formats
  const awsFormat = `rate(${minute === "0" && hour !== "*" ? "1 hour" : "1 minute"})`;
  const githubFormat = `on:\n  schedule:\n    - cron: '${cronExpression}'`;

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900">
      <div className="container mx-auto px-4 py-16 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
            Cron Expression
            <span className="text-emerald-400"> Builder</span>
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Build, validate, and understand cron expressions. 
            Better than crontab.guru with natural language and multiple export formats.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {/* Builder Section */}
          <div className="md:col-span-2 space-y-6">
            {/* Visual Builder */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h2 className="text-xl font-semibold text-white mb-4">Visual Builder</h2>
              
              <div className="grid grid-cols-5 gap-4">
                {/* Minute */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Minute</label>
                  <select
                    value={minute}
                    onChange={(e) => setMinute(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {MINUTE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-gray-800">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Hour */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Hour</label>
                  <select
                    value={hour}
                    onChange={(e) => setHour(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {HOUR_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-gray-800">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Day */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Day</label>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {DAY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-gray-800">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Month */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Month</label>
                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {MONTH_OPTIONS.map((opt) => (
                      <option key={opt} value={opt} className="bg-gray-800">
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Weekday */}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Weekday</label>
                  <select
                    value={weekday}
                    onChange={(e) => setWeekday(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {WEEKDAY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-gray-800">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Result Display */}
            <div className="bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-2xl p-6 border border-emerald-500/30">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm text-gray-300">Cron Expression</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyToClipboard(cronExpression)}
                    className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-sm text-white transition-colors"
                  >
                    Copy
                  </button>
                  <button
                    onClick={saveCron}
                    className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 rounded-lg text-sm text-white transition-colors"
                  >
                    Save
                  </button>
                </div>
              </div>
              <code className="text-3xl font-mono text-white">{cronExpression}</code>
              <p className="text-sm text-emerald-300 mt-3">
                {analysis.valid ? "✓ " : "✗ "}
                {analysis.description}
              </p>
            </div>

            {/* Next Runs */}
            {analysis.valid && analysis.nextRuns.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-white mb-4">
                  Next 5 Scheduled Runs
                  <span className="text-sm font-normal text-gray-400 ml-2">({timezone})</span>
                </h3>
                <div className="space-y-2">
                  {analysis.nextRuns.map((date, i) => (
                    <div key={i} className="flex items-center gap-3 text-gray-300">
                      <span className="text-emerald-400 font-mono text-sm">#{i + 1}</span>
                      <span className="font-mono">
                        {date.toLocaleString("en-GB", {
                          weekday: "short",
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Export Formats */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-white mb-4">Export Formats</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">Standard Cron</span>
                    <button
                      onClick={() => copyToClipboard(cronExpression)}
                      className="text-xs text-emerald-400 hover:text-emerald-300"
                    >
                      Copy
                    </button>
                  </div>
                  <code className="block p-3 bg-black/30 rounded-lg text-sm text-gray-300 font-mono">
                    {cronExpression}
                  </code>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">GitHub Actions</span>
                    <button
                      onClick={() => copyToClipboard(githubFormat)}
                      className="text-xs text-emerald-400 hover:text-emerald-300"
                    >
                      Copy
                    </button>
                  </div>
                  <code className="block p-3 bg-black/30 rounded-lg text-sm text-gray-300 font-mono whitespace-pre">
                    {githubFormat}
                  </code>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-400">AWS EventBridge (approx)</span>
                    <button
                      onClick={() => copyToClipboard(awsFormat)}
                      className="text-xs text-emerald-400 hover:text-emerald-300"
                    >
                      Copy
                    </button>
                  </div>
                  <code className="block p-3 bg-black/30 rounded-lg text-sm text-gray-300 font-mono">
                    {awsFormat}
                  </code>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Presets */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Presets</h3>
              <div className="space-y-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.cron}
                    onClick={() => loadPreset(preset)}
                    className="w-full text-left px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300 transition-colors"
                  >
                    <span className="block font-medium text-white">{preset.label}</span>
                    <code className="text-xs text-gray-500">{preset.cron}</code>
                  </button>
                ))}
              </div>
            </div>

            {/* Saved Expressions */}
            {savedExpressions.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
                <h3 className="text-lg font-semibold text-white mb-4">Saved Expressions</h3>
                <div className="space-y-2">
                  {savedExpressions.map((expr) => (
                    <div
                      key={expr}
                      className="flex items-center justify-between px-4 py-2 bg-white/5 rounded-lg"
                    >
                      <code className="text-sm text-gray-300 font-mono">{expr}</code>
                      <button
                        onClick={() => removeSaved(expr)}
                        className="text-red-400 hover:text-red-300 text-sm"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reference */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
              <h3 className="text-lg font-semibold text-white mb-4">Quick Reference</h3>
              <div className="text-sm text-gray-400 space-y-2 font-mono">
                <p>┌─────── minute (0-59)</p>
                <p>│ ┌───── hour (0-23)</p>
                <p>│ │ ┌─── day (1-31)</p>
                <p>│ │ │ ┌─ month (1-12)</p>
                <p>│ │ │ │ ┌ weekday (0-6)</p>
                <p>* * * * *</p>
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 text-xs text-gray-500">
                <p><strong>*</strong> = any value</p>
                <p><strong>*/n</strong> = every n</p>
                <p><strong>a-b</strong> = range</p>
                <p><strong>a,b</strong> = list</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 text-center text-gray-500 text-sm">
          <p>Build cron expressions without the headache ⏰</p>
          <p className="mt-2">
            <a href="https://sumaqconsulting.com" className="text-emerald-400 hover:underline">
              Sumaq Consulting
            </a>
          </p>
        </footer>
      </div>
    </main>
  );
}
