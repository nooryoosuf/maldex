"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ArrowRightLeft, Building2, CheckCircle2, Download, FileJson, Scale } from "lucide-react";
import { ChartCard } from "@/components/charts/chart-card";
import { TimeSeriesChart } from "@/components/charts/time-series-chart";
import { SegmentedControl } from "@/components/ui/segmented";
import { Badge } from "@/components/ui/badge";
import {
  AuditBadgePill,
  MetricCardWithAuditBadge,
  SourceMethodologyDrawer,
} from "@/components/terminal/metric-card-audit";
import { FlowConnectorChart, type FlowNodeItem } from "@/components/terminal/flow-connector-chart";
import { InstitutionalFilterBar } from "@/components/terminal/institutional-filter-bar";
import { OrderBookTable } from "@/components/terminal/order-book-table";
import {
  AUDIT_VS_CASH_DIVERGENCE,
  FIVE_LAYER_KPIS,
  FX_FLOW_MODEL,
  INSTITUTIONAL_LAYERS,
  MULTILATERAL_BENCHMARKS,
  SOE_OVERSIGHT_ROWS,
  SOVEREIGN_BANK_NEXUS,
  type InstitutionalLayerId,
  type MacroThemeId,
} from "@/lib/data/institutional-layers";
import { downloadCsv, downloadJson, formatPercent, toCsv } from "@/lib/format";
import { cn } from "@/lib/cn";

const RESERVE_LOOP_SERIES = [
  { period: "Mar 2026", gross: 1300.0, usable: 340.0, importCoverMonths: 2.6 },
  { period: "Apr 2026 (Sukuk/Swap)", gross: 717.9, usable: 215.0, importCoverMonths: 1.4 },
  { period: "Jun 2026", gross: 642.5, usable: 192.0, importCoverMonths: 1.05 },
  { period: "Sep 2026 (Verified)", gross: 547.8, usable: 170.0, importCoverMonths: 0.85 },
];

const ARREARS_VS_BORROWING_SERIES = [
  { item: "2027 Cash Deficit", mvrBillions: 9.4 },
  { item: "2027 Domestic Borrowing", mvrBillions: 15.6 },
  { item: "MIRA Core Receivables", mvrBillions: 14.0 },
  { item: "Gross Tax/Rent Dues (AGO)", mvrBillions: 22.0 },
];

export function ConnectTheDotsTerminal() {
  const [activeLayer, setActiveLayer] = useState<InstitutionalLayerId>("all");
  const [activeTheme, setActiveTheme] = useState<MacroThemeId>("all");
  const [activeInstitution, setActiveInstitution] = useState<string>("All");
  const [fxLens, setFxLens] = useState<"official" | "usable">("usable");

  const resetFilters = () => {
    setActiveLayer("all");
    setActiveTheme("all");
    setActiveInstitution("All");
  };

  const filteredKpis = useMemo(() => {
    return FIVE_LAYER_KPIS.filter((kpi) => {
      if (activeLayer !== "all" && kpi.layerId !== activeLayer) return false;
      if (activeTheme !== "all" && !kpi.themes.includes(activeTheme)) return false;
      if (activeInstitution !== "All" && kpi.institution !== activeInstitution) return false;
      return true;
    });
  }, [activeLayer, activeTheme, activeInstitution]);

  const displayedKpis = filteredKpis.length > 0 ? filteredKpis : FIVE_LAYER_KPIS;

  // Determine which of the 4 analytical modules match the active cross-filter
  const moduleVisibility = useMemo(() => {
    const hasFilter = activeLayer !== "all" || activeTheme !== "all" || activeInstitution !== "All";
    if (!hasFilter) {
      return { modA: true, modB: true, modC: true, modD: true };
    }

    const layerThemes =
      activeLayer !== "all"
        ? INSTITUTIONAL_LAYERS.find((l) => l.id === activeLayer)?.primaryThemes ?? []
        : [];

    const matches = (themes: Exclude<MacroThemeId, "all">[], insts: string[]) => {
      const themeOk = activeTheme === "all" || themes.includes(activeTheme);
      const layerOk = activeLayer === "all" || themes.some((t) => layerThemes.includes(t));
      const instOk = activeInstitution === "All" || insts.includes(activeInstitution);
      return themeOk && layerOk && instOk;
    };

    const raw = {
      modA: matches(["fx-liquidity", "real-economy"], ["MMA", "MIRA & Customs", "MoF & Treasury", "World Bank / IMF / ADB"]),
      modB: matches(["public-debt", "fx-liquidity"], ["MMA", "MoF & Treasury", "MPAO", "MIRA & Customs", "World Bank / IMF / ADB"]),
      modC: matches(["audit-gap", "public-debt", "real-economy"], ["AGO & Majlis", "MoF & Treasury", "PCB", "MIRA & Customs", "World Bank / IMF / ADB"]),
      modD: matches(["capital-markets", "public-debt"], ["MSE & MSD", "MPAO", "PCB"]),
    };

    if (!raw.modA && !raw.modB && !raw.modC && !raw.modD) {
      return { modA: true, modB: true, modC: true, modD: true };
    }
    return raw;
  }, [activeLayer, activeTheme, activeInstitution]);

  const fxConfig = fxLens === "official" ? FX_FLOW_MODEL.officialMode : FX_FLOW_MODEL.usableRealityMode;

  // Calculated Sovereign-Bank & Receivables metrics for Module B
  const nexusSummary = SOVEREIGN_BANK_NEXUS.summary;
  const arrearsCoverageMinPct =
    (nexusSummary.miraCoreUncollectedArrearsMvrB / nexusSummary.budget2027DomesticFinancingMvrB) * 100;
  const arrearsCoverageMaxPct =
    (nexusSummary.agoGrossTaxReceivablesEstimateMvrB / nexusSummary.budget2027DomesticFinancingMvrB) * 100;

  const exportSoeCsv = () => {
    const cols = [
      { key: "code", label: "SOE" },
      { key: "name", label: "Entity" },
      { key: "stateSharePct", label: "State Ownership (%)" },
      { key: "status", label: "Oversight Status" },
      { key: "headlineMetric", label: "Verified Metric" },
      { key: "fiscalLink", label: "Fiscal / Balance-Sheet Transmission" },
    ];
    downloadCsv("maldex-pcb-soe-oversight.csv", toCsv(cols, SOE_OVERSIGHT_ROWS as unknown as Record<string, unknown>[]));
  };

  return (
    <section id="intelligence-terminal" className="space-y-6 scroll-mt-20" aria-labelledby="terminal-heading">
      {/* Terminal Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-line pb-3.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xs border border-accent/30 bg-accent-soft px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-accent">
              5-Layer System Terminal
            </span>
            <AuditBadgePill type="official-cash-basis" compact />
            <AuditBadgePill type="ago-audited" compact />
            <AuditBadgePill type="multilateral-verified" compact />
          </div>
          <h2 id="terminal-heading" className="mt-2 text-xl font-semibold tracking-[-0.025em] text-ink sm:text-2xl">
            Connect-the-Dots Macroeconomic & Capital Markets Terminal
          </h2>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-muted">
            Trace cause-and-effect flows linking tourism & fish FX inflows, sovereign deficits, commercial bank & MPAO
            balance sheets, unpaid contractor arrears, and Maldives Stock Exchange order-book liquidity.
          </p>
        </div>
      </div>

      {/* Cross-Filtering Institutional Bar */}
      <InstitutionalFilterBar
        activeLayer={activeLayer}
        onLayerChange={setActiveLayer}
        activeTheme={activeTheme}
        onThemeChange={setActiveTheme}
        activeInstitution={activeInstitution}
        onInstitutionChange={setActiveInstitution}
        onReset={resetFilters}
      />

      {/* Cross-Filtered 5-Layer KPI Strip */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {displayedKpis.map((item) => (
          <MetricCardWithAuditBadge
            key={item.id}
            item={item}
            highlighted={activeInstitution === item.institution || (activeLayer !== "all" && item.layerId === activeLayer)}
            onSelectInstitution={(inst) =>
              setActiveInstitution((prev) => (prev === inst ? "All" : inst))
            }
          />
        ))}
      </div>

      {/* =====================================================================
          MODULE A: THE FX LIQUIDITY & RESERVE LOOP
      ===================================================================== */}
      {moduleVisibility.modA ? (
        <div className="overflow-hidden rounded-lg border border-line-strong/80 bg-surface shadow-[0_2px_12px_-4px_rgba(15,23,32,0.05)]">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono-label text-accent">Module A · Layer 1 + Layer 3</span>
                <AuditBadgePill type={fxLens === "official" ? "official-cash-basis" : "market-observed"} compact />
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-[-0.02em] text-ink">
                The FX Liquidity & Reserve Loop: Inflows, 40% Surrender & Parallel Spread
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                Why record tourism arrivals coexist with <strong className="font-medium text-ink">US$ 170.0M</strong> in usable reserves, a{" "}
                <strong className="font-medium text-negative">~MVR 20.00/USD</strong> street rate, and commercial bank card caps.
              </p>
            </div>

            <SegmentedControl
              options={[
                { value: "usable", label: "Usable Liquidity Reality" },
                { value: "official", label: "Official Reported Metrics" },
              ]}
              value={fxLens}
              onChange={(v) => setFxLens(v as "official" | "usable")}
              ariaLabel="FX liquidity analytical lens"
              size="sm"
            />
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* Lens Readout Strip */}
            <div className="grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
              <div className="bg-surface-2/40 px-3.5 py-2.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Clearing FX Rate</p>
                <p className="num mt-0.5 font-mono text-base font-semibold text-ink">{fxConfig.primaryRate}</p>
                <p
                  className={cn(
                    "font-mono text-[10px]",
                    fxLens === "usable" ? "text-negative" : "text-accent",
                  )}
                >
                  {fxConfig.spreadLabel}
                </p>
              </div>
              <div className="bg-surface-2/40 px-3.5 py-2.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Active Reserve Pool</p>
                <p className="num mt-0.5 font-mono text-base font-semibold text-ink">{fxConfig.reserveFigure}</p>
                <p className="font-mono text-[10px] text-muted">End-September 2026 verified</p>
              </div>
              <div className="bg-surface-2/40 px-3.5 py-2.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Import Cover Buffer</p>
                <p
                  className={cn(
                    "num mt-0.5 font-mono text-base font-semibold",
                    fxConfig.importCoverMonths < 1 ? "text-negative" : "text-warning",
                  )}
                >
                  {fxConfig.importCoverMonths.toFixed(2)} months
                </p>
                <p className="font-mono text-[10px] text-muted">IMF adequacy benchmark: 3.0 mos</p>
              </div>
              <div className="bg-surface-2/40 px-3.5 py-2.5">
                <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">Retail & Corporate Card Gate</p>
                <p className="mt-0.5 text-xs font-medium leading-4 text-ink">{fxConfig.cardLimitSummary}</p>
              </div>
            </div>

            {/* Sankey / Flow Connector */}
            <FlowConnectorChart nodes={fxConfig.nodes as FlowNodeItem[]} mode={fxLens} />

            {/* Dual-Axis Reserve & Import Cover Trajectory */}
            <ChartCard
              eyebrow="Dual-Axis Reserve Trajectory (2026)"
              title="MMA Gross vs. Usable Reserves & Import Cover Compression"
              description="April 2026 settlements of the $500M sovereign Sukuk and $400M currency swap compressed gross reserves from $1.30B to $547.8M and usable liquidity to $170.0M."
              tableData={RESERVE_LOOP_SERIES as unknown as Record<string, unknown>[]}
              tableColumns={[
                { key: "period", label: "Period" },
                { key: "gross", label: "Gross Reserves (US$ m)", format: "usdMillions", digits: 1 },
                { key: "usable", label: "Usable Reserves (US$ m)", format: "usdMillions", digits: 1 },
                { key: "importCoverMonths", label: "Import Cover (months)", format: "number", digits: 2 },
              ]}
              csvFilename="maldex-fx-reserve-loop-2026.csv"
              expandable
              footer={
                <SourceMethodologyDrawer
                  title="FX Loop Source & Accounting Methodology"
                  methodology={{
                    ministryOrBody: "MMA, Maldives Customs Service, MoT & First Amendment to the Foreign Currency Act",
                    cadence: "Monthly",
                    accountingBasis: "Balance-of-payments cash FX settlements vs. statutory 40% Category A resort conversion",
                    caveats:
                      "Even with 40% gross resort sales converted to MVR at 15.42, recurrent fiscal spending (+14.9% YoY) re-injects MVR liquidity that bids for scarce import dollars.",
                    sourceUrl: "https://statistics.mma.gov.mv/",
                    asOf: "Nov 2026",
                  }}
                />
              }
            >
              <TimeSeriesChart
                data={RESERVE_LOOP_SERIES as unknown as Record<string, unknown>[]}
                xKey="period"
                series={[
                  {
                    key: "gross",
                    label: "Gross Official Reserves (US$ m)",
                    type: "bar",
                    yAxisId: "left",
                    format: "usdMillions",
                    color: "rgb(var(--chart-1))",
                  },
                  {
                    key: "usable",
                    label: "Usable Reserves (US$ m)",
                    type: "bar",
                    yAxisId: "left",
                    format: "usdMillions",
                    color: "rgb(var(--chart-6))",
                  },
                  {
                    key: "importCoverMonths",
                    label: "Import Cover (months)",
                    type: "line",
                    yAxisId: "right",
                    format: "number",
                    color: "rgb(var(--chart-3))",
                  },
                ]}
                kind="mixed"
                format="usdMillions"
                rightFormat="number"
                labelType="category"
                height={220}
                yWidth={54}
                rightYWidth={38}
                digits={1}
              />
            </ChartCard>
          </div>
        </div>
      ) : null}

      {/* =====================================================================
          MODULE B: THE SOVEREIGN-BANK NEXUS & CROWDING-OUT TRACKER
      ===================================================================== */}
      {moduleVisibility.modB ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <div className="border-b border-line px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-label text-accent">Module B · Layer 1 + Layer 2</span>
              <AuditBadgePill type="multilateral-verified" compact />
              <AuditBadgePill type="ago-audited" compact />
            </div>
            <h3 className="mt-1 text-base font-semibold tracking-[-0.02em] text-ink">
              The Sovereign-Bank Nexus & Uncollected Receivables Tracker
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              How fiscal deficits and uncollected MIRA tax/resort-rent arrears channel domestic bank and MPAO pension balance sheets into T-bills and sovereign bonds.
            </p>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* Automated Insight Callout */}
            <div className="rounded-lg border border-warning/35 bg-warning-soft/45 p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <ArrowRightLeft className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-warning">
                      Automated Nexus & Receivables Diagnostic
                    </p>
                    <p className="mt-1 text-xs leading-5 text-ink">
                      Commercial banks & MMA hold <strong>~{nexusSummary.bankSystemSovereignAssetSharePct.toFixed(0)}%</strong> of total assets in sovereign/SOE debt, while{" "}
                      <strong>MPAO (MRPS)</strong> holds <strong>82.4% (MVR {nexusSummary.mpaoSovereignHoldingsMvrB}B)</strong> of retirement funds in T-bills and Treasury bonds. Meanwhile, uncollected MIRA state receivables (
                      <strong className="num font-mono">MVR {nexusSummary.miraCoreUncollectedArrearsMvrB.toFixed(1)}B–{nexusSummary.agoGrossTaxReceivablesEstimateMvrB.toFixed(1)}B</strong>) equal{" "}
                      <strong className="num font-mono text-warning">
                        {formatPercent(arrearsCoverageMinPct, 1)}–{formatPercent(arrearsCoverageMaxPct, 1)}
                      </strong>{" "}
                      of the state’s entire <strong>MVR {nexusSummary.budget2027DomesticFinancingMvrB}B</strong> 2027 domestic borrowing requirement.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-2">
              <ChartCard
                eyebrow="Balance-Sheet Concentration"
                title="Bank & Pension Sovereign Share vs. Private Credit Growth"
                description="Rising sovereign debt absorption across commercial banks (~40%) and MPAO (82.4%) coincides with moderating private-sector credit growth."
                tableData={SOVEREIGN_BANK_NEXUS.series as unknown as Record<string, unknown>[]}
                tableColumns={[
                  { key: "period", label: "Period" },
                  { key: "bankSovereignSharePct", label: "Bank Sovereign Share (%)", format: "percent", digits: 1 },
                  { key: "mpaoSovereignSharePct", label: "MPAO Sovereign Share (%)", format: "percent", digits: 1 },
                  { key: "privateCreditGrowthPct", label: "Private Credit YoY (%)", format: "percent", digits: 1 },
                ]}
                csvFilename="maldex-sovereign-bank-pension-nexus.csv"
                expandable
              >
                <TimeSeriesChart
                  data={SOVEREIGN_BANK_NEXUS.series as unknown as Record<string, unknown>[]}
                  xKey="period"
                  series={[
                    {
                      key: "mpaoSovereignSharePct",
                      label: "MPAO Sovereign Allocation (%)",
                      type: "bar",
                      yAxisId: "left",
                      format: "percent",
                      color: "rgb(var(--chart-2))",
                    },
                    {
                      key: "bankSovereignSharePct",
                      label: "Bank/MMA Sovereign Asset Share (%)",
                      type: "bar",
                      yAxisId: "left",
                      format: "percent",
                      color: "rgb(var(--chart-1))",
                    },
                    {
                      key: "privateCreditGrowthPct",
                      label: "Private Credit Growth (% YoY)",
                      type: "line",
                      yAxisId: "right",
                      format: "percent",
                      color: "rgb(var(--chart-6))",
                    },
                  ]}
                  kind="mixed"
                  format="percent"
                  rightFormat="percent"
                  labelType="category"
                  height={220}
                  yWidth={44}
                  rightYWidth={42}
                  digits={1}
                />
              </ChartCard>

              <ChartCard
                eyebrow="Borrowing vs. Uncollected Dues (MVR Billions)"
                title="2027 Domestic Borrowing Gap vs. MIRA Uncollected Arrears"
                description="Unpaid resort lease rent and tax receivables managed via MIRA rival the Treasury's annual domestic T-bill and bond financing target."
                tableData={ARREARS_VS_BORROWING_SERIES as unknown as Record<string, unknown>[]}
                tableColumns={[
                  { key: "item", label: "Fiscal / Revenue Bucket" },
                  { key: "mvrBillions", label: "Amount (MVR bn)", format: "number", digits: 2 },
                ]}
                csvFilename="maldex-borrowing-vs-mira-arrears.csv"
                expandable
              >
                <TimeSeriesChart
                  data={ARREARS_VS_BORROWING_SERIES as unknown as Record<string, unknown>[]}
                  xKey="item"
                  series={[
                    { key: "mvrBillions", label: "MVR Billions", color: "rgb(var(--chart-3))" },
                  ]}
                  kind="bar"
                  format="number"
                  labelType="category"
                  height={220}
                  yWidth={42}
                  digits={1}
                  showLegend={false}
                />
              </ChartCard>
            </div>
          </div>
        </div>
      ) : null}

      {/* =====================================================================
          MODULE C: CASH-BASIS OPTICS VS. ACCRUAL REALITY ("THE AUDIT LENS")
      ===================================================================== */}
      {moduleVisibility.modC ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <div className="border-b border-line px-4 py-3.5 sm:px-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-label text-accent">Module C · Layer 2 + Layer 4 + Layer 5</span>
              <AuditBadgePill type="official-cash-basis" compact />
              <AuditBadgePill type="ago-audited" compact />
              <AuditBadgePill type="multilateral-verified" compact />
            </div>
            <h3 className="mt-1 text-base font-semibold tracking-[-0.02em] text-ink">
              Cash-Basis Optics vs. Accrual Reality (“The Audit Lens”)
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              Contrasting Public Bank Account cash reporting against Auditor General findings on unpaid contractor invoices, compressed PSIP backlogs, and SOE debt guarantees.
            </p>
          </div>

          <div className="space-y-5 p-4 sm:p-5">
            {/* Side-by-Side Optics vs Audit Cards */}
            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-lg border border-line bg-surface-2/30 p-3.5">
                <AuditBadgePill type="official-cash-basis" />
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  Domestic Cash-Basis Headline
                </p>
                <p className="num mt-1 font-mono text-xl font-semibold text-ink">MVR 3.83B YTD Deficit</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  Records spending only when cash leaves the Treasury; aided by a <strong>−23% YTD</strong> (and −48.9% FY25) cash compression in PSIP infrastructure outlays.
                </p>
              </div>

              <div className="rounded-lg border border-warning/35 bg-warning-soft/25 p-3.5">
                <AuditBadgePill type="ago-audited" />
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  Accrual Payables & Deferred Loans
                </p>
                <p className="num mt-1 font-mono text-xl font-semibold text-warning">+MVR 7.00B Unpaid Bills</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  AGO testimony highlights ~MVR 7B in unpaid bills owed to contractors & SOEs, plus HDC SDF loan principal deferred to 2030 and interest to 2035.
                </p>
              </div>

              <div className="rounded-lg border border-positive/30 bg-positive-soft/20 p-3.5">
                <AuditBadgePill type="multilateral-verified" />
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                  Consolidated PPG Debt & DSA
                </p>
                <p className="num mt-1 font-mono text-xl font-semibold text-ink">129.7% of GDP</p>
                <p className="mt-1 text-xs leading-5 text-muted">
                  World Bank & IMF include sovereign-guaranteed SOE borrowings on top of direct Treasury debt, maintaining a <strong>High Risk of Debt Distress</strong> rating.
                </p>
              </div>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1.15fr)]">
              {/* Divergence Stacked Bar Chart */}
              <ChartCard
                eyebrow="Cash vs. Accrual Stack"
                title="Headline Cash Figures vs. Unpaid Bills & SOE Guarantees"
                description="Stacked decomposition showing off-cash obligations sitting above headline cash deficit and direct debt metrics."
                tableData={AUDIT_VS_CASH_DIVERGENCE as unknown as Record<string, unknown>[]}
                tableColumns={[
                  { key: "category", label: "Metric Lens" },
                  { key: "officialCashMvrB", label: "Official Cash / Direct", format: "number", digits: 2 },
                  { key: "unpaidContractorBillsMvrB", label: "Unpaid Bills (MVR bn)", format: "number", digits: 2 },
                  { key: "soeDeferredOrGuaranteedMvrB", label: "SOE Guaranteed / Deferred", format: "number", digits: 2 },
                ]}
                csvFilename="maldex-cash-vs-accrual-audit-lens.csv"
                expandable
              >
                <TimeSeriesChart
                  data={AUDIT_VS_CASH_DIVERGENCE as unknown as Record<string, unknown>[]}
                  xKey="category"
                  series={[
                    { key: "officialCashMvrB", label: "Official Cash / Direct", color: "rgb(var(--chart-1))" },
                    { key: "unpaidContractorBillsMvrB", label: "AGO Unpaid Bills", color: "rgb(var(--chart-3))" },
                    { key: "soeDeferredOrGuaranteedMvrB", label: "SOE Guaranteed / Deferred", color: "rgb(var(--chart-6))" },
                  ]}
                  kind="stacked-bar"
                  format="number"
                  labelType="category"
                  height={235}
                  yWidth={44}
                  digits={1}
                />
              </ChartCard>

              {/* Multilateral Reality Check Table */}
              <div className="flex flex-col justify-between overflow-hidden rounded-lg border border-line bg-surface">
                <div className="flex items-center justify-between border-b border-line px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Scale className="h-3.5 w-3.5 text-accent" />
                    <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-ink">
                      Layer 5 · Multilateral Reality Check
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadJson("maldex-multilateral-reality-check.json", MULTILATERAL_BENCHMARKS)
                    }
                    className="inline-flex h-6 items-center gap-1 rounded-xs border border-line bg-surface-2 px-2 font-mono text-[9px] text-muted hover:text-ink"
                  >
                    <FileJson className="h-2.5 w-2.5" /> JSON
                  </button>
                </div>

                <div className="divide-y divide-line/60">
                  {MULTILATERAL_BENCHMARKS.map((row) => (
                    <div key={row.indicator} className="px-4 py-2.5 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-ink">{row.indicator}</span>
                        <span className="font-mono text-[9.5px] text-faint">{row.institution}</span>
                      </div>
                      <div className="mt-1 grid gap-1.5 sm:grid-cols-2">
                        <div className="rounded-xs border border-line bg-surface-2/40 px-2 py-1">
                          <span className="block font-mono text-[8.5px] uppercase text-faint">Domestic Framing</span>
                          <span className="font-medium text-muted">{row.domesticHeadline}</span>
                        </div>
                        <div className="rounded-xs border border-positive/30 bg-positive-soft/30 px-2 py-1">
                          <span className="block font-mono text-[8.5px] uppercase text-positive">Multilateral Verified</span>
                          <span className="num font-mono font-semibold text-ink">{row.multilateralAssessment}</span>
                        </div>
                      </div>
                      <p className="mt-1 text-[11px] leading-4 text-muted">{row.gapNote}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* PCB State-Owned Enterprise (SOE) Oversight Strip */}
            <div className="overflow-hidden rounded-lg border border-line bg-surface-2/20">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-accent" />
                  <span className="mono-label text-ink">PCB State-Owned Enterprise (SOE) Fiscal & Debt Transmission</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={exportSoeCsv}
                    className="inline-flex h-6 items-center gap-1 rounded-xs border border-line bg-surface px-2 font-mono text-[9px] text-muted hover:text-ink"
                  >
                    <Download className="h-2.5 w-2.5" /> CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadJson("maldex-pcb-soe-oversight.json", SOE_OVERSIGHT_ROWS)}
                    className="inline-flex h-6 items-center gap-1 rounded-xs border border-line bg-surface px-2 font-mono text-[9px] text-muted hover:text-ink"
                  >
                    <FileJson className="h-2.5 w-2.5" /> JSON
                  </button>
                </div>
              </div>

              <div className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-3">
                {SOE_OVERSIGHT_ROWS.map((soe) => (
                  <div key={soe.code} className="bg-surface p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-semibold text-ink">{soe.code}</span>
                        <span className="ml-1.5 font-mono text-[10px] text-faint">
                          ({soe.stateSharePct.toFixed(1)}% State)
                        </span>
                      </div>
                      <AuditBadgePill type={soe.auditBadge} compact />
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-muted">{soe.name}</p>
                    <p className="num mt-1.5 font-mono text-xs font-semibold text-accent">{soe.headlineMetric}</p>
                    <p className="mt-1 text-[11px] leading-4 text-muted">{soe.fiscalLink}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* =====================================================================
          MODULE D: CAPITAL MARKET MICROSTRUCTURE & VALUATION TERMINAL
      ===================================================================== */}
      {moduleVisibility.modD ? (
        <div className="overflow-hidden rounded-lg border border-line bg-surface">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="mono-label text-accent">Module D · Layer 1 (MSE, MSD, CMDA & MPAO)</span>
                <AuditBadgePill type="exchange-reported" compact />
              </div>
              <h3 className="mt-1 text-base font-semibold tracking-[-0.02em] text-ink">
                Capital Market Microstructure & Valuation Terminal
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                Live bid-ask spreads, order-book depth ladders, and turnover velocity across all 9 MSE equities—paired with the 2026–2027 IPO & debt pipeline.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-md border border-line bg-surface-2/50 px-3 py-1.5 font-mono text-[10px]">
              <CheckCircle2 className="h-3.5 w-3.5 text-accent" />
              <span>
                Fixed-Income (<strong className="text-ink">MVR 2.42B</strong>) ={" "}
                <strong className="text-accent">3.48×</strong> Equity Turnover (<strong className="text-ink">MVR 695M</strong>)
              </span>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            <OrderBookTable
              highlightCode={activeInstitution === "PCB" ? "BML" : undefined}
              showPipeline
            />
          </div>
        </div>
      ) : null}
    </section>
  );
}
