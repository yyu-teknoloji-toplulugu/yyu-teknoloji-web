"use client";

import { useCallback, useEffect, useState } from "react";
import { useAdminAuth } from "@/components/admin/admin-auth-provider";
import { RefreshCwIcon } from "@/components/admin/admin-icons";
import { AdminLayout } from "@/components/admin/admin-layout";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminForbiddenCard,
  PermissionGuard,
} from "@/components/admin/permission-guard";
import {
  getAdminMemberDetail,
  inviteMemberFromApplication,
  listAdminMembers,
  resendAdminMemberActivation,
  updateAdminMembershipStatus,
  type AdminMemberDetail,
  type AdminMemberItem,
  type LegacyApprovedApplicationItem,
  type MembershipStatus,
} from "@/lib/api/admin-members";

const STATUS_BADGE: Record<
  MembershipStatus,
  { label: string; cls: string }
> = {
  PENDING: {
    label: "Beklemede",
    cls: "border-slate-500/40 bg-slate-500/10 text-slate-300",
  },
  APPROVED: {
    label: "Onaylandı",
    cls: "border-[#38BDF8]/40 bg-[#38BDF8]/10 text-[#38BDF8]",
  },
  ACTIVATION_PENDING: {
    label: "Aktivasyon Bekliyor",
    cls: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  },
  ACTIVE: {
    label: "Aktif Üye",
    cls: "border-[#68F4CE]/40 bg-[#68F4CE]/10 text-[#68F4CE]",
  },
  SUSPENDED: {
    label: "Askıya Alındı",
    cls: "border-orange-500/40 bg-orange-500/10 text-orange-300",
  },
  REVOKED: {
    label: "İptal Edildi",
    cls: "border-red-500/40 bg-red-500/10 text-red-300",
  },
};

function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function AdminMembersContent() {
  const { session } = useAdminAuth();
  const [items, setItems] = useState<AdminMemberItem[]>([]);
  const [legacyApps, setLegacyApps] = useState<LegacyApprovedApplicationItem[]>(
    [],
  );
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    activationPending: 0,
    suspended: 0,
  });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [selectedDetail, setSelectedDetail] =
    useState<AdminMemberDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [confirmTarget, setConfirmTarget] = useState<{
    member: AdminMemberItem;
    nextStatus: "ACTIVE" | "SUSPENDED";
  } | null>(null);
  const [statusReason, setStatusReason] = useState("");
  const [actionBusy, setActionBusy] = useState(false);

  const loadMembers = useCallback(async () => {
    if (!session?.accessToken) return;
    setLoading(true);
    try {
      const res = await listAdminMembers(session.accessToken, {
        page,
        limit: 15,
        q: search.trim() || undefined,
        status: statusFilter || undefined,
      });
      setItems(res.items);
      setTotal(res.total);
      setStats(res.stats);
      setLegacyApps(res.legacyApprovedApplications);
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Üye listesi yüklenemedi.",
      });
    } finally {
      setLoading(false);
    }
  }, [session?.accessToken, page, search, statusFilter]);

  useEffect(() => {
    void loadMembers();
  }, [loadMembers]);

  const handleOpenDetail = async (id: string) => {
    if (!session?.accessToken) return;
    setDetailLoading(true);
    try {
      const detail = await getAdminMemberDetail(session.accessToken, id);
      setSelectedDetail(detail);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Üye detayı yüklenemedi.",
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleResendActivation = async (id: string) => {
    if (!session?.accessToken || actionBusy) return;
    setActionBusy(true);
    setNotice(null);
    try {
      const res = await resendAdminMemberActivation(session.accessToken, id);
      setNotice({
        type: res.emailDeliveryStatus === "FAILED" ? "error" : "success",
        text:
          res.emailDeliveryStatus === "FAILED"
            ? `Aktivasyon tokenı üretildi ancak e-posta gönderilemedi: ${res.emailError ?? "SMTP hatası"}`
            : `Aktivasyon bağlantısı yeniden hazırlandı (Teslim durumu: ${res.emailDeliveryStatus}).`,
      });
      await loadMembers();
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Aktivasyon daveti gönderilemedi.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleInviteLegacy = async (applicationId: string) => {
    if (!session?.accessToken || actionBusy) return;
    setActionBusy(true);
    setNotice(null);
    try {
      const res = await inviteMemberFromApplication(
        session.accessToken,
        applicationId,
      );
      setNotice({
        type: res.emailDeliveryStatus === "FAILED" ? "error" : "success",
        text:
          res.emailDeliveryStatus === "FAILED"
            ? `Üyelik kaydı oluşturuldu ancak e-posta gönderilemedi: ${res.emailError ?? "SMTP hatası"}`
            : `Aktivasyon daveti oluşturuldu (Teslim durumu: ${res.emailDeliveryStatus}).`,
      });
      await loadMembers();
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Aktivasyon daveti oluşturulamadı.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!session?.accessToken || !confirmTarget || actionBusy) return;
    setActionBusy(true);
    setNotice(null);
    try {
      await updateAdminMembershipStatus(
        session.accessToken,
        confirmTarget.member.id,
        {
          status: confirmTarget.nextStatus,
          reason: statusReason.trim() || undefined,
        },
      );
      setNotice({
        type: "success",
        text:
          confirmTarget.nextStatus === "SUSPENDED"
            ? `${confirmTarget.member.fullName} üyeliği askıya alındı.`
            : `${confirmTarget.member.fullName} üyeliği yeniden etkinleştirildi.`,
      });
      setConfirmTarget(null);
      setStatusReason("");
      await loadMembers();
    } catch (err) {
      setNotice({
        type: "error",
        text:
          err instanceof Error ? err.message : "Üyelik durumu güncellenemedi.",
      });
    } finally {
      setActionBusy(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / 15));

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Üyeler"
        description="Onaylanmış topluluk üyelerini, hesap aktivasyon durumlarını ve üyelik erişimlerini yönetin."
        actions={
          <button
            type="button"
            onClick={() => void loadMembers()}
            disabled={loading}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#28364C] bg-[#0C182B] px-3.5 text-xs font-semibold text-[#F5F8FF] transition hover:border-[#38BDF8]/50 disabled:opacity-60"
          >
            <RefreshCwIcon className="h-3.5 w-3.5" />
            Yenile
          </button>
        }
      />

      {notice ? (
        <div
          role={notice.type === "error" ? "alert" : "status"}
          className={`rounded-xl border px-4 py-3 text-xs ${
            notice.type === "error"
              ? "border-red-500/40 bg-red-500/10 text-red-200"
              : "border-[#68F4CE]/40 bg-[#68F4CE]/10 text-[#68F4CE]"
          }`}
        >
          {notice.text}
        </div>
      ) : null}

      {/* Üst İstatistik Kartları */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#28364C] bg-[#0C182B] p-4">
          <p className="text-xs text-[#B2C2D6]">Toplam Üye</p>
          <p className="mt-1 font-[var(--font-heading)] text-2xl font-bold text-[#F5F8FF]">
            {stats.total}
          </p>
        </div>
        <div className="rounded-2xl border border-[#28364C] bg-[#0C182B] p-4">
          <p className="text-xs text-[#B2C2D6]">Aktif Üyeler</p>
          <p className="mt-1 font-[var(--font-heading)] text-2xl font-bold text-[#68F4CE]">
            {stats.active}
          </p>
        </div>
        <div className="rounded-2xl border border-[#28364C] bg-[#0C182B] p-4">
          <p className="text-xs text-[#B2C2D6]">Aktivasyon Bekleyenler</p>
          <p className="mt-1 font-[var(--font-heading)] text-2xl font-bold text-amber-300">
            {stats.activationPending}
          </p>
        </div>
        <div className="rounded-2xl border border-[#28364C] bg-[#0C182B] p-4">
          <p className="text-xs text-[#B2C2D6]">Askıya Alınmış Üyeler</p>
          <p className="mt-1 font-[var(--font-heading)] text-2xl font-bold text-orange-300">
            {stats.suspended}
          </p>
        </div>
      </div>

      {/* Arama & Filtre */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#28364C] bg-[#0C182B] p-4 sm:flex-row sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Ad soyad, e-posta veya bölüm ara..."
          aria-label="Üyelerde ara"
          className="min-h-[42px] flex-1 rounded-xl border border-[#28364C] bg-[#060E1C] px-3.5 text-sm text-[#F5F8FF] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          aria-label="Üyelik durumu filtresi"
          className="min-h-[42px] rounded-xl border border-[#28364C] bg-[#060E1C] px-3.5 text-sm text-[#F5F8FF] focus:border-[#38BDF8] focus:outline-none"
        >
          <option value="">Tüm Durumlar</option>
          <option value="ACTIVE">Aktif Üye</option>
          <option value="ACTIVATION_PENDING">Aktivasyon Bekliyor</option>
          <option value="SUSPENDED">Askıya Alındı</option>
          <option value="REVOKED">İptal Edildi</option>
        </select>
      </div>

      {/* Üyeler Tablosu */}
      <div className="overflow-x-auto rounded-2xl border border-[#28364C] bg-[#0C182B]">
        <table className="min-w-full divide-y divide-[#28364C] text-left text-xs">
          <thead className="bg-[#060E1C]/60 text-[11px] uppercase tracking-wider text-[#B2C2D6]">
            <tr>
              <th className="px-4 py-3">Ad Soyad</th>
              <th className="px-4 py-3">E-posta</th>
              <th className="px-4 py-3">Bölüm</th>
              <th className="px-4 py-3">Üyelik Tarihi</th>
              <th className="px-4 py-3">Üyelik Durumu</th>
              <th className="px-4 py-3">Aktivasyon Durumu</th>
              <th className="px-4 py-3 text-right">İşlemler</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#28364C]/70 text-[#F5F8FF]">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B2C2D6]">
                  Üyelik kayıtları yükleniyor...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-[#B2C2D6]">
                  Eşleşen üyelik kaydı bulunamadı.
                </td>
              </tr>
            ) : (
              items.map((m) => {
                const badge = STATUS_BADGE[m.status];
                const activationText = m.activatedAt
                  ? `Aktif (${formatShortDate(m.activatedAt)})`
                  : m.latestToken
                    ? m.latestToken.usedAt
                      ? "Kullanıldı"
                      : new Date(m.latestToken.expiresAt) <= new Date()
                        ? "Süresi Doldu"
                        : "Davet Bekliyor"
                    : "Davet Yok";
                return (
                  <tr key={m.id} className="hover:bg-[#13233D]/40">
                    <td className="px-4 py-3 font-medium">{m.fullName}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-[#B2C2D6]">
                      {m.email}
                    </td>
                    <td className="px-4 py-3 text-[#B2C2D6]">
                      {m.department ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[#B2C2D6]">
                      {formatShortDate(m.approvedAt ?? m.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.cls}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#B2C2D6]">{activationText}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleOpenDetail(m.id)}
                          className="rounded-lg border border-[#28364C] px-2.5 py-1.5 text-[11px] font-medium text-[#F5F8FF] hover:border-[#38BDF8]"
                        >
                          Detay
                        </button>
                        {(m.status === "APPROVED" ||
                          m.status === "ACTIVATION_PENDING") && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() => void handleResendActivation(m.id)}
                            className="rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#38BDF8] hover:bg-[#38BDF8]/20 disabled:opacity-50"
                          >
                            Davet Gönder
                          </button>
                        )}
                        {m.status === "ACTIVE" &&
                          m.userId !== session?.user.id && (
                            <button
                              type="button"
                              disabled={actionBusy}
                              onClick={() =>
                                setConfirmTarget({
                                  member: m,
                                  nextStatus: "SUSPENDED",
                                })
                              }
                              className="rounded-lg border border-orange-500/40 bg-orange-500/10 px-2.5 py-1.5 text-[11px] font-medium text-orange-300 hover:bg-orange-500/20 disabled:opacity-50"
                            >
                              Askıya Al
                            </button>
                          )}
                        {m.status === "SUSPENDED" && m.userId && (
                          <button
                            type="button"
                            disabled={actionBusy}
                            onClick={() =>
                              setConfirmTarget({
                                member: m,
                                nextStatus: "ACTIVE",
                              })
                            }
                            className="rounded-lg border border-[#68F4CE]/40 bg-[#68F4CE]/10 px-2.5 py-1.5 text-[11px] font-medium text-[#68F4CE] hover:bg-[#68F4CE]/20 disabled:opacity-50"
                          >
                            Yeniden Etkinleştir
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Sayfalama */}
      <div className="flex items-center justify-between text-xs text-[#B2C2D6]">
        <span>
          Toplam {total} üye • Sayfa {page} / {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="min-h-[36px] rounded-lg border border-[#28364C] px-3 disabled:opacity-40"
          >
            Önceki
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="min-h-[36px] rounded-lg border border-[#28364C] px-3 disabled:opacity-40"
          >
            Sonraki
          </button>
        </div>
      </div>

      {/* Mevcut Onaylı Başvurular (Henüz Hesap/Davet Oluşturulmamış) */}
      {legacyApps.length > 0 ? (
        <section className="rounded-2xl border border-[#28364C] bg-[#0C182B] p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-[#F5F8FF]">
              Aktivasyon Daveti Bekleyen Onaylı Başvurular
            </h2>
            <p className="mt-0.5 text-xs text-[#B2C2D6]">
              Daha önce onaylanmış ancak henüz aktivasyon daveti oluşturulmamış
              MEMBERSHIP başvurularına tekil davet gönderebilirsiniz.
            </p>
          </div>
          <div className="divide-y divide-[#28364C]/70">
            {legacyApps.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-[#F5F8FF]">{app.fullName}</p>
                  <p className="text-[#B2C2D6]">
                    {app.email} • {app.department}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void handleInviteLegacy(app.id)}
                  className="min-h-[38px] rounded-xl bg-[#38BDF8] px-3.5 text-xs font-bold text-[#060E1C] transition hover:brightness-110 disabled:opacity-50"
                >
                  Aktivasyon Daveti Gönder
                </button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* Onay Penceresi (Askıya Alma / Yeniden Etkinleştirme) */}
      {confirmTarget ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Üyelik Durumu Onayı"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#060E1C]/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#28364C] bg-[#0C182B] p-6 space-y-4">
            <h3 className="text-base font-bold text-[#F5F8FF]">
              {confirmTarget.nextStatus === "SUSPENDED"
                ? "Üyeliği Askıya Al"
                : "Üyeliği Yeniden Etkinleştir"}
            </h3>
            <p className="text-xs leading-relaxed text-[#B2C2D6]">
              <strong className="text-[#F5F8FF]">
                {confirmTarget.member.fullName}
              </strong>{" "}
              ({confirmTarget.member.email}) için üyelik durumunu güncellemek
              üzere olduğunuzu onaylayın.
            </p>
            <div>
              <label
                htmlFor="membership-status-reason"
                className="block text-xs font-medium text-[#B2C2D6]"
              >
                İşlem Nedeni (Opsiyonel)
              </label>
              <input
                id="membership-status-reason"
                type="text"
                value={statusReason}
                onChange={(e) => setStatusReason(e.target.value)}
                placeholder="Örn. Yönetim kurulu kararı"
                className="mt-1.5 w-full min-h-[42px] rounded-xl border border-[#28364C] bg-[#060E1C] px-3 text-sm text-[#F5F8FF] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setConfirmTarget(null);
                  setStatusReason("");
                }}
                className="min-h-[40px] rounded-xl border border-[#28364C] px-4 text-xs font-medium text-[#B2C2D6]"
              >
                Vazgeç
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={() => void handleConfirmStatusChange()}
                className={`min-h-[40px] rounded-xl px-4 text-xs font-bold text-[#060E1C] disabled:opacity-50 ${
                  confirmTarget.nextStatus === "SUSPENDED"
                    ? "bg-orange-400"
                    : "bg-[#68F4CE]"
                }`}
              >
                {actionBusy ? "İşleniyor..." : "Onayla"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Üye Detay Drawer */}
      {(selectedDetail || detailLoading) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Üye Detayı"
          className="fixed inset-0 z-50 flex justify-end bg-[#060E1C]/75 backdrop-blur-sm"
          onClick={() => setSelectedDetail(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto border-l border-[#28364C] bg-[#0C182B] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#28364C] pb-4">
              <h3 className="text-base font-bold text-[#F5F8FF]">
                Üye Detayları
              </h3>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="rounded-lg border border-[#28364C] px-3 py-1 text-xs text-[#B2C2D6]"
              >
                Kapat
              </button>
            </div>

            {detailLoading || !selectedDetail ? (
              <p className="text-xs text-[#B2C2D6]">Yükleniyor...</p>
            ) : (
              <div className="space-y-4 text-xs">
                <div className="rounded-xl border border-[#28364C] bg-[#060E1C]/80 p-4 space-y-1.5">
                  <p className="text-sm font-bold text-[#F5F8FF]">
                    {selectedDetail.fullName}
                  </p>
                  <p className="font-mono text-[#B2C2D6]">
                    {selectedDetail.email}
                  </p>
                  <p className="text-[#B2C2D6]">
                    Bölüm: {selectedDetail.department ?? "—"}
                  </p>
                  <p className="text-[#B2C2D6]">
                    Durum: {STATUS_BADGE[selectedDetail.status].label}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold text-[#F5F8FF]">
                    E-posta Teslim Kayıtları
                  </h4>
                  {selectedDetail.emailDeliveries.length === 0 ? (
                    <p className="text-[#B2C2D6]">Henüz e-posta kaydı yok.</p>
                  ) : (
                    <ul className="space-y-2">
                      {selectedDetail.emailDeliveries.map((d) => (
                        <li
                          key={d.id}
                          className="rounded-xl border border-[#28364C] bg-[#060E1C]/60 p-3"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[11px] text-[#38BDF8]">
                              {d.templateType}
                            </span>
                            <span className="font-semibold text-[#F5F8FF]">
                              {d.status}
                            </span>
                          </div>
                          {d.lastError ? (
                            <p className="mt-1 text-[11px] text-amber-300">
                              {d.lastError}
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminMembersPage() {
  return (
    <AdminLayout breadcrumbs={[{ label: "Üyeler" }]}>
      <PermissionGuard
        permission="members:manage"
        fallback={<AdminForbiddenCard />}
      >
        <AdminMembersContent />
      </PermissionGuard>
    </AdminLayout>
  );
}
