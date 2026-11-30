import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import type { Shuttle } from "./shuttle.types";

interface ShuttleListProps {
  shuttles: Shuttle[];
  selectedShuttle: Shuttle | null;
  onSelect: (shuttle: Shuttle) => void;
}

function ShuttleList({
  shuttles,
  selectedShuttle,
  onSelect,
}: ShuttleListProps) {
  return (
    <div className="min-w-0 rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Shuttle ID</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Battery</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {shuttles.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={3}
                className="h-24 text-center text-muted-foreground"
              >
                No shuttles available.
              </TableCell>
            </TableRow>
          ) : (
            shuttles.map((shuttle) => (
              <TableRow
                key={shuttle.identifier}
                onClick={() => onSelect(shuttle)}
                className={`cursor-pointer ${
                  selectedShuttle?.identifier ===
                  shuttle.identifier
                    ? "bg-muted"
                    : ""
                }`}
              >
                <TableCell className="font-medium">
                  {shuttle.identifier}
                </TableCell>

                <TableCell>
                  <Badge variant="outline">
                    {shuttle.status}
                  </Badge>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-3">
                    <span className="min-w-10 font-medium">
                      {shuttle.battery_percentage}
                      %
                    </span>

                    <div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{
                          width: `${shuttle.battery_percentage}%`,
                        }}
                      />
                    </div>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

export default ShuttleList;
