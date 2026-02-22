"use client";

import { useState, useEffect, useCallback } from "react";

interface Member {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
  plan: "free" | "paid";
  level: number;
  posts: number;
  comments: number;
  lastActive: string;
  tags: string[];
}

interface Metric {
  date: string;
  newMembers: number;
  churned: number;
  posts: number;
  comments: number;
  revenue: number;
}

const KEY_MEMBERS = "skool_members";
const KEY_METRICS = "skool_metrics";

// Generate sample data
function generateSampleData() {
  const members: Member[] = [];
  const metrics: Metric[] = [];
  const names = ["Alex Johnson", "Sarah Chen", "Mike Brown", "Emma Wilson", "James Lee", "Lisa Park", "Tom Davis", "Kate Miller", "Ryan Smith", "Anna White",
    "Chris Taylor", "Nina Garcia", "David Kim", "Amy Nguyen", "Mark Jones", "Julia Thompson", "Eric Wang", "Maria Lopez", "Steve Clark", "Lucy Martin"];

  const tags = ["active", "engaged", "new", "at-risk", "champion", "lurker"];

  for (let i = 0; i < 20; i++) {
    const daysAgo = Math.floor(Math.random() * 90);
    members.push({
      id: `m${i}`,
      name: names[i],
      email: `${names[i].toLowerCase().replace(" ", ".")}@email.com`,
      joinedAt: new Date(Date.now() - daysAgo * 86400000).toISOString(),
      plan: Math.random() > 0.4 ? "paid" : "free",
      level: Math.floor(Math.random() * 10) + 1,
      posts: Math.floor(Math.random() * 30),
      comments: Math.floor(Math.random() * 100),
      lastActive: new Date(Date.now() - Math.floor(Math.random() * 14) * 86400000).toISOString(),
      tags: [tags[Math.floor(Math.random() * tags.length)]],
    });
  }

  for (let i = 29; i >= 0; i--) {
    const date = new Date(Date.now() - i * 86400000);
    metrics.push({
      date: date.toISOString().split("T")[0],
      newMembers: Math.floor(Math.random() * 5) + 1,
      churned: Math.floor(Math.random() * 2),
      posts: Math.floor(Math.random() * 10) + 2,
      comments: Math.floor(Math.random() * 30) + 5,
      revenue: Math.floor(Math.random() * 200) + 50,
    });
  }

  return { members, metrics };
}

export default function Home() {
  const [members, setMembers] = useState<Member[]>([]);
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [tab, setTab] = useState<"overview" | "members" | "engagement">("overview");
  const [memberFilter, setMemberFilter] = useState<string>("all");

  useEffect(() => {
    const savedMembers = localStorage.getItem(KEY_MEMBERS);
    const savedMetrics = localStorage.getItem(KEY_METRICS);
    if (savedMembers && savedMetrics) {
      setMembers(JSON.parse(savedMembers));
      setMetrics(JSON.parse(savedMetrics));
    } else {
      const data = generateSampleData();
      setMembers(data.members);
      setMetrics(data.metrics);
      localStorage.setItem(KEY_MEMBERS, JSON.stringify(data.members));
      localStorage.setItem(KEY_METRICS, JSON.stringify(data.metrics));
    }
  }, []);

  const totalMembers = members.length;
  const paidMembers = members.filter((m) => m.plan === "paid").length;
  const totalRevenue = metrics.reduce((a, m) => a + m.revenue, 0);
  const avgEngagement = members.length ? Math.round(members.reduce((a, m) => a + m.posts + m.comments, 0) / members.length) : 0;
  const last7Posts = metrics.slice(-7).reduce((a, m) => a + m.posts, 0);
  const last7Comments = metrics.slice(-7).reduce((a, m) => a + m.comments, 0);
  const newThisWeek = metrics.slice(-7).reduce((a, m) => a + m.newMembers, 0);
  const churnedThisWeek = metrics.slice(-7).reduce((a, m) => a + m.churned, 0);

  const filteredMembers = memberFilter === "all" ? members
    : memberFilter === "paid" ? members.filter((m) => m.plan === "paid")
    : memberFilter === "free" ? members.filter((m) => m.plan === "free")
    : members.filter((m) => m.tags.includes(memberFilter));

  // Simple bar chart
  const maxPosts = Math.max(...metrics.map((m) => m.posts + m.comments), 1);

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">📊 Skool Dashboard</h1>
          <div className="flex gap-1">
            {(["overview", "members", "engagement"] as const).map((t) => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm capitalize ${tab === t ? "bg-blue-600 text-white" : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"}`}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-4 gap-4">
          {[
            { label: "Total Members", value: totalMembers, icon: "👥", change: `+${newThisWeek} this week` },
            { label: "Paid Members", value: paidMembers, icon: "💎", change: `${Math.round(paidMembers/Math.max(totalMembers,1)*100)}% conversion` },
            { label: "Revenue (30d)", value: `$${totalRevenue}`, icon: "💰", change: `$${Math.round(totalRevenue/30)}/day avg` },
            { label: "Avg Engagement", value: avgEngagement, icon: "🔥", change: `${last7Posts} posts / ${last7Comments} comments (7d)` },
          ].map((stat) => (
            <div key={stat.label} className="bg-white dark:bg-gray-900 rounded-xl p-4 border border-gray-200 dark:border-gray-800">
              <div className="flex justify-between items-start">
                <span className="text-2xl">{stat.icon}</span>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
              <p className="text-sm font-medium mt-2">{stat.label}</p>
              <p className="text-xs text-gray-400">{stat.change}</p>
            </div>
          ))}
        </div>

        {tab === "overview" && (
          <>
            {/* Activity chart */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold mb-4">Activity (Last 30 days)</h2>
              <div className="flex items-end gap-1 h-40">
                {metrics.map((m) => (
                  <div key={m.date} className="flex-1 flex flex-col gap-0.5 items-center group relative">
                    <div className="w-full bg-blue-500 rounded-t" style={{ height: `${(m.posts / maxPosts) * 100}%` }} />
                    <div className="w-full bg-green-500 rounded-b" style={{ height: `${(m.comments / maxPosts) * 100}%` }} />
                    <div className="absolute -top-8 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 whitespace-nowrap">
                      {m.date}: {m.posts}p / {m.comments}c
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 mt-2 text-xs text-gray-400">
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-blue-500 rounded" />Posts</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-500 rounded" />Comments</span>
              </div>
            </div>

            {/* Growth */}
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold mb-4">Member Growth</h2>
              <div className="flex items-end gap-1 h-32">
                {metrics.map((m) => (
                  <div key={m.date} className="flex-1 flex flex-col items-center group relative">
                    <div className="w-full bg-purple-500 rounded" style={{ height: `${Math.max((m.newMembers / 6) * 100, 5)}%` }} />
                    <div className="absolute -top-8 bg-gray-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100">
                      +{m.newMembers} / -{m.churned}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {tab === "members" && (
          <div className="space-y-4">
            <div className="flex gap-2">
              {["all", "paid", "free", "active", "at-risk", "champion"].map((f) => (
                <button key={f} onClick={() => setMemberFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm capitalize ${memberFilter === f ? "bg-blue-600 text-white" : "bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800"}`}>
                  {f}
                </button>
              ))}
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="text-left px-4 py-3">Member</th>
                    <th className="text-left px-4 py-3">Plan</th>
                    <th className="text-left px-4 py-3">Level</th>
                    <th className="text-left px-4 py-3">Posts</th>
                    <th className="text-left px-4 py-3">Comments</th>
                    <th className="text-left px-4 py-3">Last Active</th>
                    <th className="text-left px-4 py-3">Tags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3">
                        <p className="font-medium">{m.name}</p>
                        <p className="text-xs text-gray-400">{m.email}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${m.plan === "paid" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>{m.plan}</span>
                      </td>
                      <td className="px-4 py-3 font-mono">{m.level}</td>
                      <td className="px-4 py-3 font-mono">{m.posts}</td>
                      <td className="px-4 py-3 font-mono">{m.comments}</td>
                      <td className="px-4 py-3 text-xs text-gray-400">{new Date(m.lastActive).toLocaleDateString()}</td>
                      <td className="px-4 py-3">{m.tags.map((t) => <span key={t} className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded mr-1">{t}</span>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "engagement" && (
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold mb-4">Top Contributors</h2>
              {[...members].sort((a, b) => (b.posts + b.comments) - (a.posts + a.comments)).slice(0, 10).map((m, i) => (
                <div key={m.id} className="flex items-center gap-3 py-2">
                  <span className="text-sm font-bold w-6">{i + 1}.</span>
                  <span className="flex-1 text-sm">{m.name}</span>
                  <span className="text-xs text-gray-400">{m.posts + m.comments} interactions</span>
                </div>
              ))}
            </div>
            <div className="bg-white dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-800">
              <h2 className="font-semibold mb-4">At Risk (inactive 7+ days)</h2>
              {members.filter((m) => Date.now() - new Date(m.lastActive).getTime() > 7 * 86400000).map((m) => (
                <div key={m.id} className="flex items-center gap-3 py-2">
                  <span className="flex-1 text-sm">{m.name}</span>
                  <span className="text-xs text-red-400">
                    {Math.floor((Date.now() - new Date(m.lastActive).getTime()) / 86400000)}d inactive
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
