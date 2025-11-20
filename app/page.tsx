"use client"

import { useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RefreshCw, Play, Activity, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { cn } from "@/lib/utils"
import { useServiceStore } from "@/hooks/use-service-store"

export default function Dashboard() {
  const { services, isLoading, lastRefreshed, fetchServices, triggerService } = useServiceStore()

  // Poll every 2 seconds to see updates from external cron jobs
  useEffect(() => {
    fetchServices()
    const interval = setInterval(fetchServices, 2000)
    return () => clearInterval(interval)
  }, [fetchServices])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return "bg-green-500/10 text-green-500 border-green-500/20"
      case 'error': return "bg-red-500/10 text-red-500 border-red-500/20"
      case 'running': return "bg-blue-500/10 text-blue-500 border-blue-500/20"
      default: return "bg-zinc-500/10 text-zinc-500 border-zinc-500/20"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle2 className="w-4 h-4" />
      case 'error': return <XCircle className="w-4 h-4" />
      case 'running': return <RefreshCw className="w-4 h-4 animate-spin" />
      default: return <Activity className="w-4 h-4" />
    }
  }

  if (isLoading && services.length === 0) {
    return <div className="min-h-screen bg-black text-white flex items-center justify-center">Loading services...</div>
  }

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Service Monitor.</h1>
            <p className="text-zinc-400 mt-1">
              Monitoring {services.length} active services. Point your cron jobs to <code className="bg-zinc-900 px-1 py-0.5 rounded text-zinc-300 text-sm">/api/services/[id]</code>
            </p>
          </div>
          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <Clock className="w-4 h-4" />
            <span>Last updated: {lastRefreshed ? new Date(lastRefreshed).toLocaleTimeString() : '--:--:--'}</span>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Services", value: services.length, color: "text-white" },
            { label: "Healthy", value: services.filter(s => s.status === 'success').length, color: "text-green-500" },
            { label: "Failed", value: services.filter(s => s.status === 'error').length, color: "text-red-500" },
            { label: "Total Executions", value: services.reduce((acc, s) => acc + s.executionCount, 0), color: "text-blue-500" },
          ].map((stat, i) => (
            <Card key={i} className="bg-zinc-900/50 border-zinc-800">
              <CardContent className="p-6">
                <p className="text-sm font-medium text-zinc-400">{stat.label}</p>
                <p className={cn("text-2xl font-bold mt-2", stat.color)}>{stat.value}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {services.map((service) => (
            <Card key={service.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-colors group">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge variant="outline" className={cn("gap-1.5 pl-1.5 pr-2.5 py-1", getStatusColor(service.status))}>
                    {getStatusIcon(service.status)}
                    <span className="capitalize">{service.status}</span>
                  </Badge>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8 text-zinc-400 hover:text-white hover:bg-zinc-800"
                    onClick={() => triggerService(service.id)}
                    disabled={service.status === 'running'}
                  >
                    <Play className="w-4 h-4" />
                    <span className="sr-only">Trigger {service.name}</span>
                  </Button>
                </div>
                <CardTitle className="text-base font-medium text-zinc-100">{service.name}</CardTitle>
                <CardDescription className="text-xs text-zinc-500 line-clamp-1">
                  {service.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-t border-zinc-800/50">
                    <span className="text-zinc-500">Last Run</span>
                    <span className="text-zinc-300 font-mono">
                      {service.lastRun ? new Date(service.lastRun).toLocaleTimeString() : '--:--:--'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-t border-zinc-800/50">
                    <span className="text-zinc-500">Duration</span>
                    <span className="text-zinc-300 font-mono">
                      {service.lastDuration > 0 ? `${service.lastDuration}ms` : '-'}
                    </span>
                  </div>
                  <div className="pt-2 text-xs text-zinc-500 truncate">
                    {service.lastMessage}
                  </div>
                </div>
                
                {/* API Endpoint Copy Helper */}
                <div className="mt-4 pt-4 border-t border-zinc-800 group-hover:border-zinc-700 transition-colors">
                  <p className="text-[10px] uppercase tracking-wider text-zinc-600 mb-1.5 font-semibold">API Endpoint</p>
                  <code className="block w-full bg-black/50 rounded px-2 py-1.5 text-[10px] text-zinc-400 font-mono truncate select-all cursor-text">
                    /api/services/{service.id}
                  </code>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
