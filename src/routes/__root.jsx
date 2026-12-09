const _jsxFileName = "";import {jsxDEV as _jsxDEV} from "react/jsx-dev-runtime";import { QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";

function NotFoundComponent() {
  return (
    _jsxDEV('div', { className: "flex min-h-screen items-center justify-center bg-background px-4"     , children: 
      _jsxDEV('div', { className: "max-w-md text-center" , children: [
        _jsxDEV('h1', { className: "text-7xl font-bold text-foreground"  , children: "404"}, void 0, false, {fileName: _jsxFileName, lineNumber: 19}, this)
        , _jsxDEV('h2', { className: "mt-4 text-xl font-semibold text-foreground"   , children: "Page not found"  }, void 0, false, {fileName: _jsxFileName, lineNumber: 20}, this)
        , _jsxDEV('p', { className: "mt-2 text-sm text-muted-foreground"  , children: "The page you're looking for doesn't exist or has been moved."

        }, void 0, false, {fileName: _jsxFileName, lineNumber: 21}, this)
        , _jsxDEV('div', { className: "mt-6", children: 
          _jsxDEV(Link, {
            to: "/",
            className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"           ,
 children: "Go home"

          }, void 0, false, {fileName: _jsxFileName, lineNumber: 25}, this)
        }, void 0, false, {fileName: _jsxFileName, lineNumber: 24}, this)
      ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 18}, this)
    }, void 0, false, {fileName: _jsxFileName, lineNumber: 17}, this)
  );
}

function ErrorComponent({ error, reset }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    _jsxDEV('div', { className: "flex min-h-screen items-center justify-center bg-background px-4"     , children: 
      _jsxDEV('div', { className: "max-w-md text-center" , children: [
        _jsxDEV('h1', { className: "text-xl font-semibold tracking-tight text-foreground"   , children: "This page didn't load"

        }, void 0, false, {fileName: _jsxFileName, lineNumber: 47}, this)
        , _jsxDEV('p', { className: "mt-2 text-sm text-muted-foreground"  , children: "Something went wrong on our end. You can try refreshing or head back home."

        }, void 0, false, {fileName: _jsxFileName, lineNumber: 50}, this)
        , _jsxDEV('div', { className: "mt-6 flex flex-wrap justify-center gap-2"    , children: [
          _jsxDEV('button', {
            onClick: () => {
              router.invalidate();
              reset();
            },
            className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"           ,
 children: "Try again"

          }, void 0, false, {fileName: _jsxFileName, lineNumber: 54}, this)
          , _jsxDEV('a', {
            href: "/",
            className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"             ,
 children: "Go home"

          }, void 0, false, {fileName: _jsxFileName, lineNumber: 63}, this)
        ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 53}, this)
      ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 46}, this)
    }, void 0, false, {fileName: _jsxFileName, lineNumber: 45}, this)
  );
}

export const Route = createRootRouteWithContext()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "DIGICORE HMS — Hospital Command Center" },
      { name: "description", content: "Real-time hospital management information system: patients, appointments, beds, billing and analytics in one command deck." },
      { name: "author", content: "DIGICORE Systems" },
      { property: "og:title", content: "DIGICORE HMIS — Hospital Command Center" },
      { property: "og:description", content: "Real-time hospital management information system: patients, appointments, beds, billing and analytics in one command deck." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "DIGICORE HMIS — Hospital Command Center" },
      { name: "twitter:description", content: "Real-time hospital management information system: patients, appointments, beds, billing and analytics in one command deck." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/fd725abb-9c76-4ae5-b0d2-4b443808aefd/id-preview-6195bed5--9ff412d6-fbd7-437d-8b13-3ae460c9c6ee.lovable.app-1782461558425.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/fd725abb-9c76-4ae5-b0d2-4b443808aefd/id-preview-6195bed5--9ff412d6-fbd7-437d-8b13-3ae460c9c6ee.lovable.app-1782461558425.png" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" },
    ],
  }),

  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }) {
  return (
    _jsxDEV('html', { lang: "en", children: [
      _jsxDEV('head', { children: 
        _jsxDEV(HeadContent, {}, void 0, false, {fileName: _jsxFileName, lineNumber: 110}, this )
      }, void 0, false, {fileName: _jsxFileName, lineNumber: 109}, this)
      , _jsxDEV('body', { children: [
        children
        , _jsxDEV(Scripts, {}, void 0, false, {fileName: _jsxFileName, lineNumber: 114}, this )
      ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 112}, this)
    ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 108}, this)
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    _jsxDEV(QueryClientProvider, { client: queryClient, children: 
      /* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */
      _jsxDEV(Outlet, {}, void 0, false, {fileName: _jsxFileName, lineNumber: 126}, this )
    }, void 0, false, {fileName: _jsxFileName, lineNumber: 124}, this)
  );
}
