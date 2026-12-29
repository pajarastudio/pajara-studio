"use client";

import {
  ChangeEvent,
  FormEvent,
  useCallback,
  useEffect,
  useState,
} from "react";
import Image from "next/image";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

const API_URL = "https://pajara-connect-api.pajarastd.workers.dev";

type Conversation = {
  id: string;
  visitor_id: string;
  customer_name: string;
  customer_email?: string | null;
  site_key: string;
  status: string;
  created_at: string;
  updated_at: string;
  unread_count?: number;
};

type Attachment = {
  id?: string;
  file_name: string;
  mime_type: string;
  file_size: number;
  url: string | null;
};

type SelectedAttachment = {
  file: File;
  previewUrl: string;
};

type Message = {
  id: string;
  conversation_id: string;
  sender_type: "visitor" | "admin";
  message: string;
  is_read: boolean;
  created_at: string;
  attachments?: Attachment[];
};

type ConversationResponse = {
  success: boolean;
  conversations?: Conversation[];
  message?: string;
};

type MessageResponse = {
  success: boolean;
  messages?: Message[];
  message?: string;
};

const inputClass =
  "w-full rounded-xl border border-[#E7E0D6] bg-[#FFFEFC] px-4 py-3 text-sm text-[#26342A] outline-none transition placeholder:text-[#A3A097] focus:border-[#2F6B45] focus:ring-4 focus:ring-[#2F6B45]/10";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E7E0D6] bg-white px-4 py-2.5 text-xs font-bold text-[#214D32] transition hover:bg-[#F7F4EE] disabled:cursor-not-allowed disabled:opacity-50";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    new: "bg-[#FFF0D8] text-[#94601B]",
    waiting: "bg-[#FCE9E5] text-[#A34C3D]",
    replied: "bg-[#E8F1E8] text-[#326943]",
    completed: "bg-[#EEEEEE] text-[#666666]",
  };

  const labels: Record<string, string> = {
    new: "Baru",
    waiting: "Menunggu balasan",
    replied: "Sudah dibalas",
    completed: "Selesai",
  };

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${
        styles[status] || "bg-[#F0F0EC] text-[#666666]"
      }`}
    >
      {labels[status] || status}
    </span>
  );
}

function StatCard({
  label,
  value,
  description,
  active,
  onClick,
  tone = "green",
}: {
  label: string;
  value: number;
  description: string;
  active?: boolean;
  onClick?: () => void;
  tone?: "green" | "amber";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`relative overflow-hidden rounded-[24px] border p-4 text-left shadow-[0_8px_24px_rgba(45,55,40,0.035)] transition hover:-translate-y-0.5 hover:shadow-md ${
        active
          ? "border-[#2F6B45]/40 bg-[#F5F9F3]"
          : "border-[#E7E0D6] bg-white"
      }`}
    >
      <div
        className={`absolute -right-7 -top-8 h-24 w-24 rounded-full blur-2xl ${
          tone === "amber" ? "bg-[#D7AA61]/15" : "bg-[#2F6B45]/10"
        }`}
      />

      <div className="relative">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[#85877F]">
            {label}
          </span>
          <span
            className={`h-2 w-2 rounded-full ${
              tone === "amber" ? "bg-[#C28A38]" : "bg-[#2F6B45]"
            }`}
          />
        </div>

        <p className="mt-3 text-3xl font-bold tracking-tight text-[#214D32]">
          {value}
        </p>

        <p className="mt-1 text-[10px] text-[#96958D]">{description}</p>
      </div>
    </button>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="h-[540px] animate-pulse rounded-[26px] border border-[#E7E0D6] bg-white p-5">
        <div className="h-5 w-32 rounded-lg bg-[#EEEAE4]" />
        <div className="mt-5 h-10 rounded-xl bg-[#F1ECE6]" />
        <div className="mt-3 h-10 rounded-xl bg-[#F1ECE6]" />
        {[1, 2, 3, 4].map((item) => (
          <div key={item} className="mt-4 h-20 rounded-xl bg-[#F5F3EF]" />
        ))}
      </div>

      <div className="h-[540px] animate-pulse rounded-[26px] border border-[#E7E0D6] bg-white p-5">
        <div className="h-12 rounded-xl bg-[#F1ECE6]" />
        <div className="mt-8 space-y-5">
          <div className="h-20 w-3/5 rounded-2xl bg-[#F1ECE6]" />
          <div className="ml-auto h-20 w-3/5 rounded-2xl bg-[#E8F1E8]" />
          <div className="h-20 w-2/5 rounded-2xl bg-[#F1ECE6]" />
        </div>
        <div className="mt-40 h-24 rounded-xl bg-[#F1ECE6]" />
      </div>
    </div>
  );
}

export default function CustomerCarePage() {
  const [accessToken, setAccessToken] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [messageInput, setMessageInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<SelectedAttachment[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedConversation = conversations.find(
    (item) => item.id === selectedId
  );

  const apiRequest = useCallback(
    async (path: string, options: RequestInit = {}) => {
      const isFormData = options.body instanceof FormData;

      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          ...(options.body && !isFormData
            ? { "Content-Type": "application/json" }
            : {}),
          ...options.headers,
        },
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || `Permintaan gagal (${response.status})`
        );
      }

      return result;
    },
    [accessToken]
  );

  const loadConversations = useCallback(async () => {
    if (!accessToken) return;

    try {
      const result = (await apiRequest(
        "/admin/conversations"
      )) as ConversationResponse;

      const items = result.conversations ?? [];

      setConversations(items);

      setSelectedId((current) => {
        if (current && items.some((item) => item.id === current)) {
          return current;
        }

        return items[0]?.id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat percakapan."
      );
    }
  }, [accessToken, apiRequest]);

  const loadMessages = useCallback(
    async (conversationId: string, showLoading = true) => {
      if (!accessToken || !conversationId) {
        setMessages([]);
        return;
      }

      if (showLoading) setLoadingMessages(true);

      try {
        const result = (await apiRequest(
          `/admin/messages?conversation_id=${encodeURIComponent(
            conversationId
          )}`
        )) as MessageResponse;

        setMessages(result.messages ?? []);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Gagal memuat pesan."
        );
      } finally {
        if (showLoading) setLoadingMessages(false);
      }
    },
    [accessToken, apiRequest]
  );

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const { data, error: sessionError } =
          await supabase.auth.getSession();

        if (sessionError) throw sessionError;

        const token = data.session?.access_token;

        if (!token) {
          throw new Error("Sesi admin tidak ditemukan. Silakan login.");
        }

        if (!active) return;

        setAccessToken(token);
        setAuthorized(true);
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memeriksa sesi admin."
          );
        }
      } finally {
        if (active) setInitialLoading(false);
      }
    }

    void initialize();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!authorized || !accessToken) return;

    void loadConversations();

    const interval = window.setInterval(() => {
      void loadConversations();
    }, 5000);

    return () => window.clearInterval(interval);
  }, [authorized, accessToken, loadConversations]);

  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      return;
    }

    void loadMessages(selectedId);

    const interval = window.setInterval(() => {
      void loadMessages(selectedId, false);
    }, 4000);

    return () => window.clearInterval(interval);
  }, [selectedId, loadMessages]);

  useEffect(() => {
    return () => {
      selectedFiles.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
      });
    };
  }, [selectedFiles]);

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";

    if (!files.length) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    const remainingSlots = 3 - selectedFiles.length;

    if (remainingSlots <= 0) {
      setError("Maksimal 3 lampiran dalam satu pesan.");
      return;
    }

    const validFiles: SelectedAttachment[] = [];

    for (const file of files.slice(0, remainingSlots)) {
      if (!allowedTypes.includes(file.type)) {
        setError(`${file.name}: format file tidak didukung.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name}: ukuran maksimal 5 MB.`);
        continue;
      }

      validFiles.push({
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setSelectedFiles((current) => [...current, ...validFiles]);
  }

  function removeSelectedFile(index: number) {
    setSelectedFiles((current) => {
      const target = current[index];

      if (target) URL.revokeObjectURL(target.previewUrl);

      return current.filter((_, i) => i !== index);
    });
  }

  async function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const message = messageInput.trim();

    if ((!message && selectedFiles.length === 0) || !selectedId || sending) {
      return;
    }

    setSending(true);
    setError("");
    setNotice("");

    try {
      if (selectedFiles.length > 0) {
        const formData = new FormData();

        formData.append("conversation_id", selectedId);
        formData.append("message", message);

        selectedFiles.forEach(({ file }) => {
          formData.append("files", file);
        });

        await apiRequest("/admin/message/reply-with-attachments", {
          method: "POST",
          body: formData,
        });
      } else {
        await apiRequest("/admin/message/reply", {
          method: "POST",
          body: JSON.stringify({
            conversation_id: selectedId,
            message,
          }),
        });
      }

      selectedFiles.forEach(({ previewUrl }) => {
        URL.revokeObjectURL(previewUrl);
      });

      setSelectedFiles([]);
      setMessageInput("");
      setNotice("Balasan berhasil dikirim.");

      await loadMessages(selectedId, false);
      await loadConversations();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengirim balasan."
      );
    } finally {
      setSending(false);
    }
  }

  const filteredConversations = conversations.filter((item) => {
    const keyword = search.toLowerCase();

    const matchesSearch =
      item.customer_name?.toLowerCase().includes(keyword) ||
      item.customer_email?.toLowerCase().includes(keyword) ||
      item.id.toLowerCase().includes(keyword);

    const matchesFilter =
      filter === "all" ||
      (filter === "unread" && (item.unread_count ?? 0) > 0) ||
      item.status === filter;

    return matchesSearch && matchesFilter;
  });

  function formatTime(value: string) {
    if (!value) return "";

    return new Date(value).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function siteLabel(site: string) {
    switch (site) {
      case "website":
        return "Website";
      case "customer":
        return "Customer Website";
      case "links":
        return "Pajara Links";
      case "news":
        return "Pajara News";
      default:
        return site || "Tidak diketahui";
    }
  }

  const unreadTotal = conversations.reduce(
    (total, item) => total + (item.unread_count ?? 0),
    0
  );

  const completedTotal = conversations.filter(
    (item) => item.status === "completed"
  ).length;

  const activeTotal = conversations.length - completedTotal;

  if (initialLoading) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 py-6 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <LoadingSkeleton />
        </div>
      </main>
    );
  }

  if (!authorized) {
    return (
      <main className="min-h-screen bg-[#F1ECE6] px-4 py-8 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="rounded-[30px] bg-gradient-to-br from-[#193C29] via-[#214D32] to-[#326B48] p-6 text-white shadow-xl sm:p-8">
            <div className="flex items-center gap-3">
              <Image
                src="/icon-512.png"
                alt="Pajara Studio"
                width={44}
                height={44}
                className="h-11 w-11 rounded-2xl border border-white/20 bg-white/10 p-1.5 object-contain"
              />
              <div>
                <p className="text-[10px] font-bold tracking-[2px]">
                  PAJARA STUDIO
                </p>
                <p className="text-xs text-white/65">Admin Workspace</p>
              </div>
            </div>
          </div>

          <div className="mt-6 rounded-[26px] border border-[#E7E0D6] bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FCE9E5] text-xl font-bold text-[#A34C3D]">
              !
            </div>
            <h2 className="mt-4 font-serif text-2xl text-[#214D32]">
              Akses tidak tersedia
            </h2>
            <p className="mt-2 text-sm text-[#85877F]">
              {error || "Silakan login sebagai admin."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F1ECE6] px-4 pb-28 pt-6 text-[#26342A] sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* HEADER */}
        <header className="relative isolate overflow-hidden rounded-[30px] bg-gradient-to-br from-[#193C29] via-[#214D32] to-[#326B48] p-5 text-white shadow-[0_20px_55px_rgba(25,60,41,0.18)] sm:p-7">
          <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-48 w-48 rounded-full bg-white/[0.045] blur-2xl" />
          <div className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-[#A7C4A3]/10 blur-3xl" />

          <div className="relative">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-1.5">
                  <Image
                    src="/icon-512.png"
                    alt="Pajara Studio"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div>
                  <p className="text-[11px] font-extrabold tracking-[2px]">
                    PAJARA STUDIO
                  </p>
                  <p className="mt-0.5 text-[11px] text-white/60">
                    Admin Workspace
                  </p>
                </div>
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold tracking-[1.5px] text-white/85">
                CUSTOMER RELATIONS
              </span>
            </div>

            <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 text-[10px] font-bold tracking-[2px] text-[#D8C6A8]">
                  PUSAT KOMUNIKASI
                </p>
                <h1 className="font-serif text-3xl tracking-tight sm:text-4xl">
                  Customer Care
                </h1>
                <p className="mt-2 max-w-lg text-xs leading-6 text-white/70 sm:text-sm">
                  Kelola percakapan dan tanggapi kebutuhan pelanggan Pajara
                  Studio dari satu tempat.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/85">
                    {conversations.length} Percakapan
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-medium text-white/85">
                    {unreadTotal} Belum dibaca
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  void loadConversations();
                  if (selectedId) void loadMessages(selectedId);
                }}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/20"
              >
                <span className="text-base">↻</span>
                Perbarui Data
              </button>
            </div>
          </div>
        </header>

        {/* STATS */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label="Total Percakapan"
            value={conversations.length}
            description="Seluruh percakapan masuk"
            active={filter === "all"}
            onClick={() => setFilter("all")}
          />
          <StatCard
            label="Belum Dibaca"
            value={unreadTotal}
            description="Pesan yang perlu diperhatikan"
            tone="amber"
            active={filter === "unread"}
            onClick={() => setFilter("unread")}
          />
          <StatCard
            label="Percakapan Aktif"
            value={activeTotal}
            description="Belum berstatus selesai"
            active={filter === "waiting"}
            onClick={() => setFilter("waiting")}
          />
          <StatCard
            label="Selesai"
            value={completedTotal}
            description="Percakapan telah ditutup"
            active={filter === "completed"}
            onClick={() => setFilter("completed")}
          />
        </section>

        {/* ALERTS */}
        {error && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#E9C7BE] bg-[#FCE9E5] px-4 py-3 text-xs text-[#A34C3D]">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              className="text-lg leading-none"
            >
              ×
            </button>
          </div>
        )}

        {notice && (
          <div className="flex items-start justify-between gap-3 rounded-2xl border border-[#C9DDC8] bg-[#E8F1E8] px-4 py-3 text-xs text-[#326943]">
            <span>{notice}</span>
            <button
              type="button"
              onClick={() => setNotice("")}
              className="text-lg leading-none"
            >
              ×
            </button>
          </div>
        )}

        {/* WORKSPACE */}
        <section className="grid min-h-[680px] gap-5 lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* CONVERSATION LIST */}
          <aside className="flex min-h-[420px] min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#E7E0D6] bg-white shadow-[0_8px_30px_rgba(45,55,40,0.035)]">
            <div className="flex items-center justify-between border-b border-[#F0ECE5] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="h-7 w-1 rounded-full bg-gradient-to-b from-[#2F6B45] to-[#8A6A4A]" />
                <div>
                  <h2 className="text-sm font-bold text-[#214D32]">
                    Percakapan
                  </h2>
                  <p className="mt-0.5 text-[10px] text-[#96958D]">
                    Daftar pesan pelanggan
                  </p>
                </div>
              </div>

              <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#EDF3EB] px-2 text-[10px] font-bold text-[#326943]">
                {filteredConversations.length}
              </span>
            </div>

            <div className="space-y-3 p-4">
              <input
                className={inputClass}
                placeholder="Cari nama, email, atau ID..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />

              <select
                className={inputClass}
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
              >
                <option value="all">Semua percakapan</option>
                <option value="unread">Belum dibaca</option>
                <option value="new">Baru</option>
                <option value="waiting">Menunggu balasan</option>
                <option value="replied">Sudah dibalas</option>
                <option value="completed">Selesai</option>
              </select>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-4">
              {filteredConversations.length === 0 ? (
                <div className="flex min-h-40 flex-col items-center justify-center px-5 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5F3EF] text-xl text-[#8A6A4A]">
                    ✉
                  </div>
                  <p className="mt-3 text-xs font-semibold text-[#214D32]">
                    Belum ada percakapan
                  </p>
                  <p className="mt-1 text-[10px] text-[#96958D]">
                    Percakapan pelanggan akan muncul di sini.
                  </p>
                </div>
              ) : (
                filteredConversations.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => {
                      setSelectedId(item.id);
                      setError("");
                      setNotice("");
                    }}
                    className={`block w-full rounded-2xl border p-3.5 text-left transition ${
                      selectedId === item.id
                        ? "border-[#B9D0BC] bg-[#F1F6EF] shadow-sm"
                        : "border-transparent bg-[#FAF9F6] hover:border-[#E7E0D6] hover:bg-[#F7F4EE]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#26342A]">
                          {item.customer_name || "Pelanggan"}
                        </p>
                        {item.customer_email && (
                          <p className="mt-1 truncate text-[10px] text-[#96958D]">
                            {item.customer_email}
                          </p>
                        )}
                      </div>

                      <span className="shrink-0 text-[9px] text-[#96958D]">
                        {formatTime(item.updated_at)}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-medium text-[#8A6A4A]">
                        {siteLabel(item.site_key)}
                      </span>

                      {(item.unread_count ?? 0) > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-[#A34C3D] px-1.5 text-[9px] font-bold text-white">
                          {item.unread_count}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5">
                      <StatusBadge status={item.status} />
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* CHAT PANEL */}
          <section className="flex min-h-[560px] min-w-0 flex-col overflow-hidden rounded-[26px] border border-[#E7E0D6] bg-white shadow-[0_8px_30px_rgba(45,55,40,0.035)]">
            {!selectedConversation ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-[#EDF3EB] text-2xl text-[#326943]">
                  ✉
                </div>
                <h2 className="mt-5 font-serif text-xl text-[#214D32]">
                  Customer Care
                </h2>
                <p className="mt-2 max-w-xs text-xs leading-5 text-[#96958D]">
                  Pilih percakapan dari daftar untuk melihat pesan dan
                  membalas pelanggan.
                </p>
              </div>
            ) : (
              <>
                {/* CHAT HEADER */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0ECE5] bg-white px-4 py-4 sm:px-5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EDF3EB] text-sm font-bold text-[#326943]">
                      {(selectedConversation.customer_name || "P")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-[#214D32]">
                        {selectedConversation.customer_name || "Pelanggan"}
                      </h2>
                      <p className="mt-1 truncate text-[10px] text-[#96958D]">
                        {siteLabel(selectedConversation.site_key)}
                        {selectedConversation.customer_email
                          ? ` · ${selectedConversation.customer_email}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={selectedConversation.status} />
                </div>

                {/* MESSAGES */}
                <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-[#FCFBF9] p-4 sm:p-5">
                  {loadingMessages ? (
                    <div className="flex flex-1 items-center justify-center">
                      <p className="text-xs text-[#96958D]">
                        Memuat pesan...
                      </p>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex flex-1 items-center justify-center">
                      <p className="text-center text-xs text-[#96958D]">
                        Belum ada pesan dalam percakapan ini.
                      </p>
                    </div>
                  ) : (
                    messages.map((item) => (
                      <div
                        key={item.id}
                        className={`flex w-full ${
                          item.sender_type === "admin"
                            ? "justify-end"
                            : "justify-start"
                        }`}
                      >
                        <div
                          className={`max-w-[88%] overflow-hidden rounded-2xl px-3.5 py-3 sm:max-w-[78%] ${
                            item.sender_type === "admin"
                              ? "rounded-br-md bg-[#EAF2E9]"
                              : "rounded-bl-md border border-[#EAE5DC] bg-white"
                          }`}
                        >
                          <span className="mb-2 block text-[9px] font-extrabold text-[#66806B]">
                            {item.sender_type === "admin"
                              ? "Pajara Studio"
                              : selectedConversation.customer_name}
                          </span>

                          {item.message && (
                            <p className="whitespace-pre-wrap break-words text-xs leading-6 text-[#333333]">
                              {item.message}
                            </p>
                          )}

                          {item.attachments && item.attachments.length > 0 && (
                            <div className="mt-3 flex flex-col gap-2">
                              {item.attachments.map((file, index) => (
                                <div
                                  key={file.id || `${file.file_name}-${index}`}
                                  className="max-w-full"
                                >
                                  {file.url &&
                                  file.mime_type.startsWith("image/") ? (
                                    <a
                                      href={file.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="block overflow-hidden rounded-xl border border-[#EAE5DC]"
                                    >
                                      <img
                                        src={file.url}
                                        alt={file.file_name}
                                        className="block max-h-[280px] max-w-full bg-[#F5F3EF] object-contain"
                                      />
                                      <span className="block truncate bg-white px-2 py-1.5 text-[9px] text-[#77776F]">
                                        {file.file_name}
                                      </span>
                                    </a>
                                  ) : file.url &&
                                    file.mime_type === "application/pdf" ? (
                                    <a
                                      href={file.url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex max-w-[280px] items-center gap-3 rounded-xl border border-[#E5E1DA] bg-white p-3 text-[#214D32] transition hover:bg-[#F7F4EE]"
                                    >
                                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FCE9E5] text-[10px] font-extrabold text-[#A34C3D]">
                                        PDF
                                      </span>
                                      <span className="min-w-0">
                                        <strong className="block break-all text-[10px]">
                                          {file.file_name}
                                        </strong>
                                        <small className="mt-1 block text-[9px] text-[#85877F]">
                                          Buka dokumen PDF
                                        </small>
                                      </span>
                                    </a>
                                  ) : (
                                    <span className="text-[10px] text-[#A34C3D]">
                                      Lampiran tidak tersedia: {file.file_name}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}

                          <time className="mt-2 block text-right text-[9px] text-[#92928B]">
                            {formatTime(item.created_at)}
                          </time>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* REPLY AREA */}
                {selectedConversation.status === "completed" ? (
                  <div className="border-t border-[#EEEAE4] bg-[#F5F3EF] px-5 py-5 text-center">
                    <p className="text-xs font-semibold text-[#77776F]">
                      Percakapan ini sudah selesai.
                    </p>
                    <p className="mt-1 text-[10px] text-[#96958D]">
                      Balasan baru tidak tersedia untuk percakapan ini.
                    </p>
                  </div>
                ) : (
                  <form
                    className="border-t border-[#EEEAE4] bg-white p-3.5 sm:p-4"
                    onSubmit={handleSend}
                  >
                    {selectedFiles.length > 0 && (
                      <div className="mb-3 flex flex-wrap gap-2">
                        {selectedFiles.map((item, index) => (
                          <div
                            className="relative flex max-w-full items-center gap-2 rounded-xl border border-[#E5E1DA] bg-[#FAFAF8] p-2 pr-8"
                            key={item.previewUrl}
                          >
                            {item.file.type.startsWith("image/") ? (
                              <img
                                src={item.previewUrl}
                                alt={item.file.name}
                                className="h-11 w-11 shrink-0 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#FCE9E5] text-[10px] font-bold text-[#A34C3D]">
                                PDF
                              </div>
                            )}

                            <div className="min-w-0">
                              <strong className="block max-w-[140px] truncate text-[10px] text-[#214D32]">
                                {item.file.name}
                              </strong>
                              <small className="mt-1 block text-[9px] text-[#85877F]">
                                {(item.file.size / 1024 / 1024).toFixed(2)} MB
                              </small>
                            </div>

                            <button
                              type="button"
                              className="absolute right-2 top-1.5 text-lg leading-none text-[#A34C3D] disabled:opacity-50"
                              onClick={() => removeSelectedFile(index)}
                              disabled={sending}
                              aria-label="Hapus lampiran"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <textarea
                      value={messageInput}
                      onChange={(event) =>
                        setMessageInput(event.target.value)
                      }
                      placeholder="Tulis balasan untuk pelanggan..."
                      maxLength={2000}
                      rows={3}
                      disabled={sending}
                      className={`${inputClass} min-h-[84px] resize-y`}
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <label
                          className={`${secondaryButton} cursor-pointer ${
                            sending || selectedFiles.length >= 3
                              ? "pointer-events-none opacity-50"
                              : ""
                          }`}
                        >
                          <span>＋</span>
                          Lampiran
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,application/pdf"
                            multiple
                            onChange={handleFileSelect}
                            disabled={sending || selectedFiles.length >= 3}
                            className="hidden"
                          />
                        </label>

                        <span className="text-[10px] text-[#96958D]">
                          {selectedFiles.length}/3 file ·{" "}
                          {messageInput.length}/2000 karakter
                        </span>
                      </div>

                      <button
                        type="submit"
                        disabled={
                          (!messageInput.trim() &&
                            selectedFiles.length === 0) ||
                          sending
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#214D32] to-[#326B48] px-5 py-3 text-xs font-bold text-white shadow-[0_6px_16px_rgba(33,77,50,0.16)] transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {sending ? "Mengirim..." : "Kirim Balasan"}
                        {!sending && <span>→</span>}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
          </section>
        </section>

        {/* FOOTER */}
        <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#DED8CE] pt-5 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <Image
              src="/icon-192.png"
              alt="Pajara Studio"
              width={28}
              height={28}
              className="h-7 w-7 rounded-lg object-contain"
            />
            <div>
              <p className="text-[10px] font-extrabold tracking-[1.5px] text-[#214D32]">
                PAJARA STUDIO
              </p>
              <p className="text-[9px] text-[#96958D]">
                Desain yang punya arah.
              </p>
            </div>
          </div>

          <p className="text-[9px] text-[#96958D]">
            Customer Care · Berakar di Tanah Pasundan
          </p>
        </footer>
      </div>
    </main>
  );
}
