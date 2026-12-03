"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Award,
  Bell,
  Briefcase,
  CheckCheck,
  Clock,
  Heart,
} from "lucide-react";
import { useTaanal } from "@/context/TaanalContext";
import type { NotificationType } from "@/types/taanal";

interface NotificationsViewProps {
  onBack: () => void;
  onNavigateTarget: (route: string) => void;
}

export function NotificationsView({
  onBack,
  onNavigateTarget,
}: NotificationsViewProps) {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useTaanal();

  const [filter, setFilter] = useState<"all" | "unread">("all");

  const visible = notifications.filter((n) =>
    filter === "unread" ? !n.read : true
  );

  const iconByType: Record<NotificationType, React.ReactNode> = {
    vote: <Heart className="h-4 w-4 text-[#4F46E5] dark:text-[#A5B4FC]" aria-hidden="true" />,
    cooldown: <Clock className="h-4 w-4 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />,
    ranking: <Award className="h-4 w-4 text-[#FF9933]" aria-hidden="true" />,
    business: <Briefcase className="h-4 w-4 text-[#06B6D4]" aria-hidden="true" />,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 text-sm font-bold text-[var(--color-text)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Retour
        </button>

        {unreadNotificationsCount > 0 && (
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-[12px] px-3 text-xs font-bold text-[var(--color-link)] hover:bg-[var(--color-surface)]"
          >
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Tout marquer lu
          </button>
        )}
      </div>

      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl font-semibold text-[var(--color-text)]">
            Notifications
          </h1>
          <p className="text-xs text-[var(--color-text-muted)]">
            Alertes intégrées · Le push reste facultatif (F14)
          </p>
        </div>

        <div className="inline-flex rounded-[12px] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
          {[
            { id: "all" as const, label: "Toutes" },
            {
              id: "unread" as const,
              label: `Non lues (${unreadNotificationsCount})`,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[34px] cursor-pointer rounded-[8px] px-3 text-xs font-bold ${
                filter === tab.id
                  ? "bg-[#4F46E5] text-white"
                  : "text-[var(--color-text-muted)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center">
          <Bell className="mx-auto h-8 w-8 text-[var(--color-text-muted)]" aria-hidden="true" />
          <p className="mt-3 font-heading text-base font-semibold text-[var(--color-text)]">
            Aucune alerte non lue
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">
            Tes confirmations de vote et rappels de fin de délai apparaîtront
            ici.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markNotificationRead(item.id);
                onNavigateTarget(item.targetRoute);
              }}
              className={`flex w-full cursor-pointer items-start gap-3 rounded-[16px] border p-4 text-left transition-colors ${
                item.read
                  ? "border-[var(--color-border)] bg-[var(--color-surface)]"
                  : "border-[#4F46E5]/50 bg-[var(--color-surface-soft)]"
              }`}
            >
              <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--color-bg)]">
                {iconByType[item.type]}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading text-sm font-semibold text-[var(--color-text)]">
                    {item.title}
                  </p>
                  {!item.read && (
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#4F46E5]"
                      aria-label="Non lu"
                    />
                  )}
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-muted)]">
                  {item.body}
                </p>
                <p className="mt-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                  {item.createdAtLabel}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
