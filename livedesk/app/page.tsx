import { supabase } from '@/lib/supabase'

export default async function Home() {
  const { data: leads, error } = await supabase
    .from('v_active_queue')
    .select('*')
    .order('position', { ascending: true })

  if (error) return <div className="p-10 text-red-600">Connection Error: {error.message}</div>

  return (
    <main className="min-h-screen bg-[#07111f] text-white p-6">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-start mb-8">
          <div>
            <p className="text-cyan-400 text-sm font-bold tracking-wide">RESPONSEFIRST LIVE DESK</p>
            <h1 className="text-5xl font-black mt-2">Know who to call first.</h1>
            <p className="text-slate-400 mt-3">Real-time ranked storm lead queue</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl px-6 py-4 text-right">
            <p className="text-4xl font-black text-cyan-400">{leads?.length}</p>
            <p className="text-slate-400 text-sm">Active Leads</p>
          </div>
        </header>

        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-red-950/40 border border-red-800 rounded-2xl p-5">
            <p className="text-red-300 text-sm">Call Now</p>
            <p className="text-3xl font-black">{leads?.filter(l => l.final_action === 'CALL_NOW').length}</p>
          </div>
          <div className="bg-orange-950/40 border border-orange-800 rounded-2xl p-5">
            <p className="text-orange-300 text-sm">Call Next</p>
            <p className="text-3xl font-black">{leads?.filter(l => l.final_action === 'CALL_NEXT').length}</p>
          </div>
          <div className="bg-blue-950/40 border border-blue-800 rounded-2xl p-5">
            <p className="text-blue-300 text-sm">Call Today</p>
            <p className="text-3xl font-black">{leads?.filter(l => l.final_action === 'CALL_TODAY').length}</p>
          </div>
          <div className="bg-emerald-950/40 border border-emerald-800 rounded-2xl p-5">
            <p className="text-emerald-300 text-sm">Top Score</p>
            <p className="text-3xl font-black">{leads?.[0]?.score ?? 0}</p>
          </div>
        </div>

        <section className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="grid grid-cols-12 px-6 py-4 text-xs text-slate-500 uppercase tracking-widest border-b border-slate-800">
            <div className="col-span-1">Rank</div>
            <div className="col-span-4">Lead</div>
            <div className="col-span-2">Action</div>
            <div className="col-span-3">Reason</div>
            <div className="col-span-2 text-right">Score</div>
          </div>

          {leads?.map((lead) => (
            <div key={lead.id} className="grid grid-cols-12 items-center px-6 py-5 border-b border-slate-800 last:border-b-0 hover:bg-slate-800/50">
              <div className="col-span-1">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-black">
                  #{lead.position}
                </div>
              </div>

              <div className="col-span-4">
                <p className="text-lg font-bold">{lead.full_name}</p>
                <p className="text-slate-500 text-sm">{lead.phone || 'No phone shown'}</p>
              </div>

              <div className="col-span-2">
                <span className="px-3 py-1 rounded-full bg-cyan-500/15 text-cyan-300 text-xs font-bold">
                  {lead.final_action}
                </span>
              </div>

              <div className="col-span-3 text-slate-400 text-sm">
                {lead.reason_line || lead.category || 'Ranked by score priority'}
              </div>

              <div className="col-span-2 text-right">
                <p className="text-3xl font-black text-emerald-400">{lead.score}</p>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  )
}