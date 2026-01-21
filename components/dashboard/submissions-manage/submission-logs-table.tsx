"use client";

import { useState, useMemo } from "react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, XCircle, Search, FileText } from "lucide-react";
import type { SubmissionLogEntry } from "@/app/actions/admin/submissions";

interface SubmissionLogsTableProps {
    logs: SubmissionLogEntry[];
}

type FilterType = "all" | "today" | "week" | "month";

export default function SubmissionLogsTable({ logs }: SubmissionLogsTableProps) {
    const [filter, setFilter] = useState<FilterType>("all");
    const [searchQuery, setSearchQuery] = useState("");

    const filteredLogs = useMemo(() => {
        let result = [...logs];

        // Apply date filter
        const now = new Date();
        switch (filter) {
            case "today":
                const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                result = result.filter(log => new Date(log.createdAt) >= todayStart);
                break;
            case "week":
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                result = result.filter(log => new Date(log.createdAt) >= weekAgo);
                break;
            case "month":
                const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
                result = result.filter(log => new Date(log.createdAt) >= monthAgo);
                break;
        }

        // Apply search filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            result = result.filter(log => 
                log.projectName.toLowerCase().includes(query) ||
                log.userName.toLowerCase().includes(query) ||
                log.userEmail.toLowerCase().includes(query) ||
                log.projectId.toLowerCase().includes(query)
            );
        }

        return result;
    }, [logs, filter, searchQuery]);

    const formatDate = (date: Date) => {
        return new Date(date).toLocaleDateString("nl-NL", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    return (
        <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex gap-2">
                    <Button
                        variant={filter === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilter("all")}
                    >
                        Alles
                    </Button>
                    <Button
                        variant={filter === "today" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilter("today")}
                    >
                        Vandaag
                    </Button>
                    <Button
                        variant={filter === "week" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilter("week")}
                    >
                        Deze week
                    </Button>
                    <Button
                        variant={filter === "month" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilter("month")}
                    >
                        Deze maand
                    </Button>
                </div>
                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                    <Input
                        placeholder="Zoek project of eigenaar..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Datum & Tijd</TableHead>
                            <TableHead>Actie</TableHead>
                            <TableHead>Project</TableHead>
                            <TableHead>Eigenaar</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredLogs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                                    <FileText className="size-8 mx-auto mb-2 text-muted-foreground/50" />
                                    Geen logs gevonden
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredLogs.map((log) => (
                                <TableRow key={log.id}>
                                    <TableCell className="text-muted-foreground">
                                        {formatDate(log.createdAt)}
                                    </TableCell>
                                    <TableCell>
                                        {log.action === "submitted" ? (
                                            <Badge className="gap-1 bg-green-500/10 text-green-600 border-green-500/20 hover:bg-green-500/20">
                                                <CheckCircle2 className="size-3" />
                                                Ingediend
                                            </Badge>
                                        ) : (
                                            <Badge className="gap-1 bg-orange-500/10 text-orange-600 border-orange-500/20 hover:bg-orange-500/20">
                                                <XCircle className="size-3" />
                                                Ingetrokken
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{log.projectName}</span>
                                            <span className="text-xs text-muted-foreground">{log.projectId.slice(0, 8)}...</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col">
                                            <span className="font-medium">{log.userName}</span>
                                            <span className="text-xs text-muted-foreground">{log.userEmail}</span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Results count */}
            <p className="text-sm text-muted-foreground">
                {filteredLogs.length} {filteredLogs.length === 1 ? "log" : "logs"} gevonden
            </p>
        </div>
    );
}
