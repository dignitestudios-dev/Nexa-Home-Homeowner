 "use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-4" />
        ),
        info: (
          <InfoIcon className="size-6" />
        ),
        warning: (
          <TriangleAlertIcon className="size-4" />
        ),
        error: (
          <OctagonXIcon className="size-4" />
        ),
        loading: (
          <Loader2Icon className="size-4 animate-spin" />
        ),
      }}
      style={
        {
          "--normal-bg": "#ffffff",
          "--normal-text": "#181818",
          "--normal-border": "#E2E8F0",
          "--border-radius": "16px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "group font-sans border shadow-xl rounded-2xl p-4 flex items-start gap-3 bg-white text-[#181818] border-slate-200 pointer-events-auto",
          title: "font-semibold text-sm text-[#181818] tracking-tight",
          description: "text-xs font-normal text-[#565656] mt-0.5 leading-relaxed",
          actionButton:
            "bg-[#005864] text-white hover:bg-[#004752] text-xs font-medium rounded-lg px-3 py-1.5 transition-colors",
          cancelButton:
            "bg-slate-100 text-[#181818] hover:bg-slate-200 text-xs font-medium rounded-lg px-3 py-1.5 transition-colors",
          info: "!bg-white !text-[#181818] !border-[#005864]/20 shadow-lg [&_[data-icon]]:text-[#005864]",
          success: "!bg-white !text-[#181818] !border-emerald-500/20 shadow-lg [&_[data-icon]]:text-emerald-600",
          warning: "!bg-white !text-[#181818] !border-amber-500/20 shadow-lg [&_[data-icon]]:text-amber-500",
          error: "!bg-white !text-[#181818] !border-red-500/20 shadow-lg [&_[data-icon]]:text-red-500",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
