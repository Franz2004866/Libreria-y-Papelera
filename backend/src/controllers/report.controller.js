import { ReportService } from "../services/report.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function parseDateParam(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined;
}

export const ReportController = {
  dashboard: asyncHandler(async (req, res) => {
    const start = parseDateParam(req.query.start);
    const end = parseDateParam(req.query.end);
    const data = await ReportService.getDashboard({ start, end });
    res.json(data);
  }),

  exportCsv: asyncHandler(async (req, res) => {
    const start = parseDateParam(req.query.start);
    const end = parseDateParam(req.query.end);
    const csv = await ReportService.exportSalesCsv({ start, end });

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader("Content-Disposition", 'attachment; filename="reporte_ventas.csv"');
    res.send(csv);
  }),
};
