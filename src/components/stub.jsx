const _jsxFileName = "";import {jsxDEV as _jsxDEV} from "react/jsx-dev-runtime";
import { PageHeader, Card, EmptyState } from "@/components/AppShell";

function makeStub(title, breadcrumb, description) {
  return () => (
    _jsxDEV('div', { className: "p-8 max-w-[1400px] mx-auto"  , children: [
      _jsxDEV(PageHeader, { title: title, breadcrumb: breadcrumb, description: description,}, void 0, false, {fileName: _jsxFileName, lineNumber: 7}, this )
      , _jsxDEV(Card, { children: _jsxDEV(EmptyState, { title: "Module coming online"  , description: "This module is being provisioned. Check back shortly."       ,}, void 0, false, {fileName: _jsxFileName, lineNumber: 8}, this )}, void 0, false, {fileName: _jsxFileName, lineNumber: 8}, this)
    ]}, void 0, true, {fileName: _jsxFileName, lineNumber: 6}, this)
  );
}

export const stubs = { makeStub };
