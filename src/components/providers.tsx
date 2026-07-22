"use client";

import { AppRouterCacheProvider } from "@mui/material-nextjs/v15-appRouter";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";

const muiTheme = createTheme({
  palette: {
    mode: "light",
    primary: { main: "#4f46e5" },
  },
  typography: {
    fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
  },
  components: {
    MuiPopover: { defaultProps: { container: () => document.body } },
    MuiPopper: { defaultProps: { container: () => document.body } },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AppRouterCacheProvider options={{ key: "mui" }}>
      <ThemeProvider theme={muiTheme}>
        <TooltipProvider delay={200}>
          {children}
          <Toaster richColors position="top-right" />
        </TooltipProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
