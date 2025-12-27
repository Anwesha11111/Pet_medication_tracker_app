import { Layout } from "@/components/Navigation";
import { useLogs } from "@/hooks/use-logs";
import { usePets } from "@/hooks/use-pets";
import { format, parseISO } from "date-fns";
import { Loader2, Calendar } from "lucide-react";

export default function History() {
  // Fetch all logs (no date filter)
  const { data: logs, isLoading } = useLogs();
  
  if (isLoading) {
    return (
      <Layout>
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  // Group logs by date
  const groupedLogs = logs?.reduce((acc, log) => {
    const dateStr = log.date;
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(log);
    return acc;
  }, {} as Record<string, typeof logs>);

  // Sort dates desc
  const sortedDates = Object.keys(groupedLogs || {}).sort((a, b) => 
    new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <Layout>
      <h1 className="text-3xl font-bold mb-8">History Log</h1>

      {!logs || logs.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-border">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold mb-2">No history yet</h2>
          <p className="text-muted-foreground">Medications marked as taken will appear here.</p>
        </div>
      ) : (
        <div className="space-y-8 relative before:absolute before:left-4 md:before:left-4 before:top-2 before:bottom-0 before:w-0.5 before:bg-border">
          {sortedDates.map(date => (
            <div key={date} className="relative pl-12">
              {/* Timeline dot */}
              <div className="absolute left-1.5 top-2 w-5 h-5 rounded-full border-4 border-background bg-primary shadow-sm" />
              
              <h3 className="text-lg font-bold mb-4">{format(parseISO(date), 'MMMM do, yyyy')}</h3>
              
              <div className="grid gap-3">
                {groupedLogs[date].map(log => (
                  <div key={log.id} className="bg-white p-4 rounded-2xl border border-border shadow-sm flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-primary">{log.pet.name}</span>
                        <span className="text-muted-foreground text-sm">• {log.medication.name}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {log.medication.dosage} at {format(parseISO(log.takenAt as unknown as string), 'h:mm a')}
                      </p>
                    </div>
                    <div className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full uppercase tracking-wider">
                      {log.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
