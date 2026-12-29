
"use client";

import Image from "next/image";
import { Suspense, useEffect, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter, useSearchParams } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

type Order = {
  id: string;
  customer_id: string;
  order_code: string;
  service_name: string;
  design_type: string | null;
  quantity: number | null;
  brief: string | null;
  notes: string | null;
  total_amount: number | null;
  dp_amount: number | null;
  remaining_amount: number | null;
  status: string;
  deadline: string | null;
  created_at: string;
};

type Customer = {
  id: string;
  full_name: string | null;
  phone: string | null;
};

type ReferenceFile = {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
  url: string | null;
};

type Payment = {
  id: string;
  order_id: string;
  payment_method: string | null;
  payment_type: string | null;
  amount: number | null;
  transaction_id: string | null;
  proof_file_id: string | null;
  status: string | null;
  verified_by: string | null;
  verified_at: string | null;
  notes: string | null;
  created_at: string;
};

type PaymentProof = {
  id: string;
  file_name: string;
  file_path: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
  url: string | null;
};

type Revision = {
  id: string;
  order_id: string;
  revision_number: number;
  customer_note: string | null;
  admin_note: string | null;
  status: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

function formatRupiah(value: number | null | undefined) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value || 0));
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  return new Date(value).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatFileSize(bytes: number | null | undefined) {
  if (!bytes) return "-";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getWhatsAppUrl(phone: string | null | undefined) {
  if (!phone) return null;

  let number = phone.replace(/\D/g, "");

  if (number.startsWith("0")) {
    number = "62" + number.slice(1);
  } else if (number.startsWith("8")) {
    number = "62" + number;
  }

  return number ? `https://wa.me/${number}` : null;
}

function getStatusLabel(status: string | null | undefined) {
  switch (status) {
    case "pending":
      return "Pesanan Baru";
    case "waiting_dp":
      return "Menunggu DP";
    case "processing":
      return "Diproses";
    case "revision":
      return "Revisi";
    case "waiting_payment":
      return "Menunggu Pelunasan";
    case "completed":
      return "Selesai";
    case "cancelled":
      return "Dibatalkan";
    default:
      return status || "-";
  }
}

function getStatusClass(status: string | null | undefined) {
  switch (status) {
    case "completed":
      return "status-green";
    case "processing":
      return "status-blue";
    case "revision":
      return "status-purple";
    case "cancelled":
      return "status-red";
    case "waiting_payment":
    case "waiting_dp":
      return "status-amber";
    default:
      return "status-neutral";
  }
}

function getPaymentStatusLabel(status: string | null | undefined) {
  switch (status) {
    case "pending":
      return "Menunggu Verifikasi";
    case "verified":
      return "Terverifikasi";
    case "rejected":
      return "Ditolak";
    default:
      return status || "-";
  }
}

function getPaymentStatusClass(status: string | null | undefined) {
  switch (status) {
    case "verified":
      return "status-green";
    case "rejected":
      return "status-red";
    default:
      return "status-amber";
  }
}

function getRevisionStatusLabel(status: string | null | undefined) {
  switch (status) {
    case "pending":
      return "Menunggu Diproses";
    case "processing":
      return "Sedang Diproses";
    case "completed":
      return "Selesai";
    case "rejected":
      return "Ditolak";
    default:
      return status || "-";
  }
}

function getRevisionStatusClass(status: string | null | undefined) {
  switch (status) {
    case "completed":
      return "status-green";
    case "processing":
      return "status-blue";
    case "rejected":
      return "status-red";
    default:
      return "status-amber";
  }
}

function isImageFile(type: string | null | undefined, name: string) {
  return (
    Boolean(type?.startsWith("image/")) ||
    /\.(jpg|jpeg|png|webp|gif)$/i.test(name)
  );
}

function isPdfFile(type: string | null | undefined, name: string) {
  return type === "application/pdf" || /\.pdf$/i.test(name);
}

function isSettlement(payment: Payment | null) {
  return payment?.payment_type?.trim().toLowerCase() === "pelunasan";
}

function Section({
  title,
  description,
  children,
  collapsible = false,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  collapsible?: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <section className="detail-section">
      {collapsible ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((current) => !current)}
            aria-expanded={open}
            className="section-toggle"
          >
            <div className="min-w-0">
              <h2>{title}</h2>
              {description && <p>{description}</p>}
            </div>

            <span className={`section-chevron ${open ? "is-open" : ""}`}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-5 w-5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </span>
          </button>

          {open && <div className="section-content">{children}</div>}
        </>
      ) : (
        <>
          <div className="section-heading">
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <div className="section-content">{children}</div>
        </>
      )}
    </section>
  );
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: ReactNode;
}) {
  return (
    <div className="info-row">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="empty-state">
      <span className="empty-icon">{icon}</span>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <main className="detail-page">
      <div className="detail-shell">
        <div className="detail-hero skeleton-hero">
          <div className="skeleton-brand">
            <div className="skeleton-block skeleton-logo" />
            <div className="skeleton-lines">
              <div className="skeleton-block skeleton-line w-28" />
              <div className="skeleton-block skeleton-line w-20" />
            </div>
          </div>
          <div className="skeleton-block skeleton-pill" />
          <div className="skeleton-block skeleton-heading" />
          <div className="skeleton-block skeleton-line w-40" />
          <div className="skeleton-divider" />
          <div className="skeleton-block skeleton-line w-48" />
        </div>

        <div className="skeleton-section">
          <div className="skeleton-block skeleton-line w-36" />
          <div className="skeleton-block skeleton-line w-full mt-5" />
          <div className="skeleton-block skeleton-line w-4/5 mt-4" />
          <div className="skeleton-block skeleton-line w-full mt-4" />
          <div className="skeleton-block skeleton-line w-3/5 mt-4" />
        </div>

        <div className="skeleton-section">
          <div className="skeleton-block skeleton-line w-32" />
          <div className="skeleton-block skeleton-line w-full mt-5" />
          <div className="skeleton-block skeleton-line w-3/4 mt-4" />
        </div>

        <div className="skeleton-section">
          <div className="skeleton-block skeleton-line w-40" />
          <div className="skeleton-block skeleton-line w-full mt-5" />
          <div className="skeleton-block skeleton-line w-4/5 mt-4" />
        </div>
      </div>
    </main>
  );
}

function OrderDetailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  const [order, setOrder] = useState<Order | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [isPackageOrder, setIsPackageOrder] = useState(false);
  const [referenceFiles, setReferenceFiles] = useState<ReferenceFile[]>([]);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [paymentProof, setPaymentProof] = useState<PaymentProof | null>(null);
  const [revisions, setRevisions] = useState<Revision[]>([]);
  const [revisionNotes, setRevisionNotes] = useState<Record<string, string>>(
    {}
  );
  const [revisionActions, setRevisionActions] = useState<
    Record<string, boolean>
  >({});

  const [loading, setLoading] = useState(true);
  const [loadingPayment, setLoadingPayment] = useState(false);
  const [loadingRevisions, setLoadingRevisions] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [totalInput, setTotalInput] = useState("");
  const [savingPrice, setSavingPrice] = useState(false);
  const [changingStatus, setChangingStatus] = useState(false);
  const [paymentAction, setPaymentAction] = useState<
    "verify" | "reject" | null
  >(null);
  const [uploadingFinal, setUploadingFinal] = useState(false);

  useEffect(() => {
    if (!orderId) {
      setError("ID pesanan tidak ditemukan.");
      setLoading(false);
      return;
    }

    void loadOrder(orderId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orderId]);

  async function checkAdmin() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session?.user) {
      router.replace("/");
      return null;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles_v2")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      await supabase.auth.signOut();
      router.replace("/");
      return null;
    }

    return session.user;
  }

  async function loadOrder(id: string) {
    try {
      setLoading(true);
      setError("");
      setMessage("");
      setCustomer(null);

      const user = await checkAdmin();
      if (!user) return;

      const { data, error: orderError } = await supabase
        .from("orders")
        .select(
          "id, customer_id, order_code, service_name, design_type, quantity, brief, notes, total_amount, dp_amount, remaining_amount, status, deadline, created_at"
        )
        .eq("id", id)
        .single();

      if (orderError) throw orderError;

      const { data: customerData, error: customerError } = await supabase
        .from("profiles_v2")
        .select("id, full_name, phone")
        .eq("id", data.customer_id)
        .maybeSingle();

      if (customerError) {
        console.error("Gagal memuat data customer:", customerError);
      }

      setCustomer(customerData as Customer | null);

      const { data: subscriptionRequest, error: subscriptionError } =
        await supabase
          .from("subscription_requests")
          .select("id")
          .eq("order_id", id)
          .limit(1)
          .maybeSingle();

      if (subscriptionError) {
        throw new Error(
          `Gagal memeriksa jenis pesanan paket: ${subscriptionError.message}`
        );
      }

      const packageOrder = Boolean(subscriptionRequest);

      setOrder(data as Order);
      setIsPackageOrder(packageOrder);
      setTotalInput(String(data.total_amount ?? ""));

      if (packageOrder) {
        setPayment(null);
        setPaymentProof(null);
        setLoadingPayment(false);
        await Promise.all([loadReferenceFiles(id), loadRevisions(id)]);
      } else {
        await Promise.all([
          loadReferenceFiles(id),
          loadPayment(id, data.status),
          loadRevisions(id),
        ]);
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat detail pesanan."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadReferenceFiles(id: string) {
    const { data, error: filesError } = await supabase
      .from("order_files")
      .select("id, file_name, file_path, file_type, file_size, created_at")
      .eq("order_id", id)
      .eq("file_category", "reference")
      .order("created_at", { ascending: false });

    if (filesError) {
      console.error("Gagal memuat file referensi:", filesError);
      return;
    }

    if (!data?.length) {
      setReferenceFiles([]);
      return;
    }

    const filesWithUrls = await Promise.all(
      data.map(async (file) => {
        const { data: signedData } = await supabase.storage
          .from("pajara-files")
          .createSignedUrl(file.file_path, 60 * 60);

        return { ...file, url: signedData?.signedUrl || null };
      })
    );

    setReferenceFiles(filesWithUrls as ReferenceFile[]);
  }

  async function loadPayment(id: string, orderStatus: string) {
    try {
      setLoadingPayment(true);
      setPayment(null);
      setPaymentProof(null);

      const { data: paymentRows, error: paymentError } = await supabase
        .from("payments")
        .select(
          "id, order_id, payment_method, payment_type, amount, transaction_id, proof_file_id, status, verified_by, verified_at, notes, created_at"
        )
        .eq("order_id", id)
        .order("created_at", { ascending: false });

      if (paymentError) throw paymentError;

      const rows = (paymentRows || []) as Payment[];
      const dpPayment = rows.find(
        (item) => item.payment_type?.trim().toLowerCase() === "dp"
      );
      const settlementPayment = rows.find(
        (item) => item.payment_type?.trim().toLowerCase() === "pelunasan"
      );

      let selectedPayment: Payment | undefined;

      if (orderStatus === "waiting_payment") {
        selectedPayment = settlementPayment;
      } else if (orderStatus === "completed") {
        selectedPayment = settlementPayment || dpPayment;
      } else {
        selectedPayment = dpPayment;
      }

      if (!selectedPayment) {
        setPayment(null);
        setPaymentProof(null);
        return;
      }

      setPayment(selectedPayment);

      if (!selectedPayment.proof_file_id) {
        setPaymentProof(null);
        return;
      }

      const { data: proofData, error: proofError } = await supabase
        .from("order_files")
        .select("id, file_name, file_path, file_type, file_size, created_at")
        .eq("id", selectedPayment.proof_file_id)
        .maybeSingle();

      if (proofError) throw proofError;

      if (!proofData) {
        setPaymentProof(null);
        return;
      }

      const { data: signedData, error: signedError } = await supabase.storage
        .from("pajara-files")
        .createSignedUrl(proofData.file_path, 60 * 60);

      if (signedError) {
        console.error("Gagal membuat signed URL bukti pembayaran:", signedError);
      }

      setPaymentProof({
        ...proofData,
        url: signedData?.signedUrl || null,
      } as PaymentProof);
    } catch (err: unknown) {
      console.error("Gagal memuat pembayaran:", err);
      setPayment(null);
      setPaymentProof(null);
      setError(
        `Gagal memuat data pembayaran: ${
          err instanceof Error ? err.message : "Kesalahan tidak diketahui"
        }`
      );
    } finally {
      setLoadingPayment(false);
    }
  }

  async function loadRevisions(id: string) {
    try {
      setLoadingRevisions(true);

      const { data, error: revisionsError } = await supabase
        .from("revisions")
        .select(
          "id, order_id, revision_number, customer_note, admin_note, status, created_by, created_at, updated_at"
        )
        .eq("order_id", id)
        .order("revision_number", { ascending: false });

      if (revisionsError) {
        console.error("Gagal memuat revisi:", revisionsError);
        setRevisions([]);
        return;
      }

      const revisionData = (data || []) as Revision[];
      setRevisions(revisionData);

      const notes: Record<string, string> = {};
      revisionData.forEach((revision) => {
        notes[revision.id] = revision.admin_note || "";
      });
      setRevisionNotes(notes);
    } catch (err) {
      console.error("Gagal memuat revisi:", err);
      setRevisions([]);
    } finally {
      setLoadingRevisions(false);
    }
  }

  async function handleRevisionStatusChange(
    revision: Revision,
    newStatus: string
  ) {
    if (!order) return;

    try {
      setRevisionActions((current) => ({
        ...current,
        [revision.id]: true,
      }));
      setError("");
      setMessage("");

      const adminNote = revisionNotes[revision.id]?.trim() || null;

      const { error: revisionError } = await supabase
        .from("revisions")
        .update({
          status: newStatus,
          admin_note: adminNote,
          updated_at: new Date().toISOString(),
        })
        .eq("id", revision.id);

      if (revisionError) throw revisionError;

      if (newStatus === "completed" || newStatus === "rejected") {
        const { error: orderError } = await supabase
          .from("orders")
          .update({
            status: "completed",
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);

        if (orderError) throw orderError;

        setOrder((current) =>
          current ? { ...current, status: "completed" } : current
        );
      } else if (newStatus === "processing" && order.status !== "revision") {
        const { error: orderError } = await supabase
          .from("orders")
          .update({
            status: "revision",
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);

        if (orderError) throw orderError;

        setOrder((current) =>
          current ? { ...current, status: "revision" } : current
        );
      }

      setRevisions((current) =>
        current.map((item) =>
          item.id === revision.id
            ? {
                ...item,
                status: newStatus,
                admin_note: adminNote,
                updated_at: new Date().toISOString(),
              }
            : item
        )
      );

      setMessage(
        `Revisi #${revision.revision_number} berhasil diubah menjadi ${getRevisionStatusLabel(newStatus)}.`
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memperbarui status revisi."
      );
    } finally {
      setRevisionActions((current) => ({
        ...current,
        [revision.id]: false,
      }));
    }
  }

  async function handleSaveRevisionNote(revision: Revision) {
    try {
      setRevisionActions((current) => ({
        ...current,
        [revision.id]: true,
      }));
      setError("");
      setMessage("");

      const adminNote = revisionNotes[revision.id]?.trim() || null;

      const { data, error: updateError } = await supabase
        .from("revisions")
        .update({
          admin_note: adminNote,
          updated_at: new Date().toISOString(),
        })
        .eq("id", revision.id)
        .select(
          "id, order_id, revision_number, customer_note, admin_note, status, created_by, created_at, updated_at"
        )
        .single();

      if (updateError) throw updateError;

      setRevisions((current) =>
        current.map((item) =>
          item.id === revision.id ? (data as Revision) : item
        )
      );

      setMessage(
        `Catatan revisi #${revision.revision_number} berhasil disimpan.`
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal menyimpan catatan revisi."
      );
    } finally {
      setRevisionActions((current) => ({
        ...current,
        [revision.id]: false,
      }));
    }
  }

  async function handleSavePrice() {
    if (!order || isPackageOrder) return;

    setMessage("");
    setError("");

    const total = Number(totalInput);

    if (!Number.isFinite(total) || total < 0) {
      setError("Masukkan total harga yang valid.");
      return;
    }

    try {
      setSavingPrice(true);

      const dp = Math.floor(total / 2);
      const remaining = total - dp;

      const { data, error: updateError } = await supabase
        .from("orders")
        .update({
          total_amount: total,
          dp_amount: dp,
          remaining_amount: remaining,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id)
        .select(
          "id, customer_id, order_code, service_name, design_type, quantity, brief, notes, total_amount, dp_amount, remaining_amount, status, deadline, created_at"
        )
        .single();

      if (updateError) throw updateError;

      setOrder(data as Order);
      setTotalInput(String(data.total_amount ?? ""));
      setMessage("Harga pesanan berhasil disimpan.");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan harga.");
    } finally {
      setSavingPrice(false);
    }
  }

  async function handleStatusChange(event: ChangeEvent<HTMLSelectElement>) {
    if (!order) return;

    const newStatus = event.target.value;

    try {
      setChangingStatus(true);
      setError("");
      setMessage("");

      const { error: updateError } = await supabase
        .from("orders")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", order.id);

      if (updateError) throw updateError;

      setOrder((current) =>
        current ? { ...current, status: newStatus } : current
      );

      if (!isPackageOrder) {
        await loadPayment(order.id, newStatus);
      }

      setMessage(`Status pesanan diubah menjadi ${getStatusLabel(newStatus)}.`);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal mengubah status pesanan."
      );
    } finally {
      setChangingStatus(false);
    }
  }

  async function handlePaymentAction(action: "verify" | "reject") {
    if (!order || !payment || isPackageOrder) return;

    if (!payment.proof_file_id) {
      setError("Bukti pembayaran belum tersedia.");
      return;
    }

    try {
      setPaymentAction(action);
      setError("");
      setMessage("");

      const user = await checkAdmin();
      if (!user) return;

      const newStatus = action === "verify" ? "verified" : "rejected";
      const processedAt = new Date().toISOString();
      const settlement = isSettlement(payment);

      const { data: updatedPayment, error: paymentError } = await supabase
        .from("payments")
        .update({
          status: newStatus,
          verified_by: user.id,
          verified_at: processedAt,
        })
        .eq("id", payment.id)
        .select(
          "id, order_id, payment_method, payment_type, amount, transaction_id, proof_file_id, status, verified_by, verified_at, notes, created_at"
        )
        .single();

      if (paymentError) throw paymentError;

      setPayment(updatedPayment as Payment);

      if (action === "verify") {
        if (settlement) {
          const { error: orderError } = await supabase
            .from("orders")
            .update({
              status: "completed",
              updated_at: processedAt,
            })
            .eq("id", order.id);

          if (orderError) {
            setError(
              `Pelunasan terverifikasi, tetapi status pesanan gagal diubah: ${orderError.message}`
            );
            return;
          }

          setOrder((current) =>
            current ? { ...current, status: "completed" } : current
          );
          setMessage(
            "Pembayaran pelunasan berhasil diverifikasi. Pesanan sekarang Selesai."
          );
        } else if (order.status === "waiting_dp") {
          const { error: orderError } = await supabase
            .from("orders")
            .update({
              status: "processing",
              updated_at: processedAt,
            })
            .eq("id", order.id);

          if (orderError) {
            setError(
              `DP berhasil diverifikasi, tetapi status pesanan gagal diubah: ${orderError.message}`
            );
            return;
          }

          setOrder((current) =>
            current ? { ...current, status: "processing" } : current
          );
          setMessage(
            "Pembayaran DP berhasil diverifikasi. Pesanan sekarang Diproses."
          );
        } else {
          setMessage(
            `Pembayaran ${payment.payment_type || ""} berhasil diverifikasi.`
          );
        }
      } else {
        setMessage(
          `Pembayaran ${payment.payment_type || ""} berhasil ditolak. Status pesanan tidak diubah.`
        );
      }
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal memproses pembayaran."
      );
    } finally {
      setPaymentAction(null);
    }
  }

  async function handleUploadFinalFile(event: ChangeEvent<HTMLInputElement>) {
    if (!order) return;

    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setMessage("");

    if (file.size > 20 * 1024 * 1024) {
      setError("Ukuran file maksimal 20 MB.");
      event.target.value = "";
      return;
    }

    try {
      setUploadingFinal(true);

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session?.user) {
        throw new Error("Sesi admin tidak ditemukan.");
      }

      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      const filePath = `orders/${order.id}/final/${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("pajara-files")
        .upload(filePath, file, {
          upsert: false,
          contentType: file.type || "application/octet-stream",
        });

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from("order_files").insert({
        order_id: order.id,
        file_name: file.name,
        file_path: filePath,
        file_type: file.type || null,
        file_size: file.size,
        file_category: "final",
        revision_id: null,
        uploaded_by: session.user.id,
      });

      if (insertError) {
        await supabase.storage.from("pajara-files").remove([filePath]);
        throw insertError;
      }

      setMessage("File final berhasil diupload.");
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Gagal mengupload file final."
      );
    } finally {
      setUploadingFinal(false);
      event.target.value = "";
    }
  }

  if (loading) return <LoadingSkeleton />;

  if (!order) {
    return (
      <main className="detail-page">
        <div className="detail-shell error-shell">
          <div className="error-card">
            <span className="error-symbol">!</span>
            <h1>Detail pesanan tidak tersedia</h1>
            <p>{error || "Pesanan tidak ditemukan."}</p>
            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="primary-button"
            >
              Kembali ke Pesanan
            </button>
          </div>
        </div>
        <DetailStyles />
      </main>
    );
  }

  const settlementPayment = isSettlement(payment);
  const paymentTitle = settlementPayment
    ? "Pembayaran Pelunasan"
    : "Pembayaran DP";
  const paymentAmountLabel = settlementPayment
    ? "Nominal Pelunasan"
    : "Nominal DP";

  const whatsappUrl = getWhatsAppUrl(customer?.phone);

  return (
    <main className="detail-page">
      <div className="detail-shell">
        <header className="detail-hero">
          <div className="hero-decoration hero-decoration-one" />
          <div className="hero-decoration hero-decoration-two" />
          <div className="hero-decoration hero-decoration-three" />

          <div className="hero-top">
            <div className="hero-brand">
              <div className="hero-logo">
                <Image
                  src="/icon-512.png"
                  alt="Pajara Studio"
                  width={46}
                  height={46}
                  priority
                />
              </div>
              <div className="hero-brand-text">
                <span>PAJARA STUDIO</span>
                <small>BERAKAR DI TANAH PASUNDAN</small>
              </div>
            </div>

            <span className="glass-indicator">
              <span className="indicator-dot" />
              ADMIN WORKSPACE
            </span>
          </div>

          <div className="hero-main">
            <button
              type="button"
              onClick={() => router.push("/orders")}
              className="back-glass"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
              Kembali ke Pesanan
            </button>

            <p className="hero-eyebrow">RUANG KENDALI / PESANAN</p>
            <h1>Detail Pesanan</h1>
            <p className="hero-code">{order.order_code}</p>
          </div>

          <div className="hero-bottom">
            <div className="hero-service">
              <span className="service-name">
                {order.service_name || "Layanan"}
              </span>
              {order.design_type && (
                <span className="service-tag">{order.design_type}</span>
              )}
              {isPackageOrder && (
                <span className="service-tag">Pesanan Paket</span>
              )}
            </div>

            <span className={`status-pill ${getStatusClass(order.status)}`}>
              <span className="status-dot" />
              {getStatusLabel(order.status)}
            </span>
          </div>
        </header>

        {error && (
          <div className="feedback feedback-error">
            <span>!</span>
            <p>{error}</p>
          </div>
        )}

        {message && (
          <div className="feedback feedback-success">
            <span>✓</span>
            <p>{message}</p>
          </div>
        )}

        <div className="detail-layout">
          <div className="detail-main-column">
            <Section
              title="Informasi Pesanan"
              description="Ringkasan data dan jadwal pesanan customer."
            >
              <InfoRow label="Kode Pesanan" value={order.order_code} />
              <InfoRow label="Layanan" value={order.service_name || "-"} />
              <InfoRow label="Jenis Desain" value={order.design_type || "-"} />
              <InfoRow label="Jumlah" value={order.quantity ?? "-"} />
              <InfoRow
                label="Tanggal Pesanan"
                value={formatDate(order.created_at)}
              />
              <InfoRow label="Deadline" value={formatDate(order.deadline)} />
            </Section>

            <Section
              title="Informasi Customer"
              description="Informasi kontak customer yang terdaftar pada akun."
            >
              {customer ? (
                <>
                  <InfoRow
                    label="Nama Customer"
                    value={customer.full_name || "-"}
                  />
                  <InfoRow
                    label="Nomor WhatsApp"
                    value={customer.phone || "Belum diisi"}
                  />

                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="primary-button whatsapp-button"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2C6.52 2 2.03 6.48 2.03 12c0 1.77.47 3.5 1.36 5.03L2 22l5.1-1.34A10 10 0 1 0 12.04 2Zm0 18.2a8.15 8.15 0 0 1-4.15-1.13l-.3-.18-3.03.8.81-2.95-.2-.31a8.16 8.16 0 1 1 6.87 3.77Zm4.48-6.12c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.01-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.46-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.51.58.18 1.1.15 1.51.09.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
                      </svg>
                      Hubungi WhatsApp
                    </a>
                  ) : (
                    <div className="notice notice-warning mt-4">
                      Nomor WhatsApp customer belum tersedia atau belum valid.
                    </div>
                  )}
                </>
              ) : (
                <EmptyState
                  icon="◎"
                  title="Informasi customer tidak tersedia"
                  description="Data profil customer tidak berhasil ditemukan untuk pesanan ini."
                />
              )}
            </Section>

            <Section
              title="Brief & Catatan"
              description="Arahan dan informasi tambahan dari customer."
            >
              <div className="brief-block">
                <p className="field-eyebrow">BRIEF DESAIN</p>
                <p className="whitespace-pre-wrap break-words">
                  {order.brief || "Tidak ada brief."}
                </p>
              </div>

              <div className="brief-block mt-4">
                <p className="field-eyebrow">CATATAN TAMBAHAN</p>
                <p className="whitespace-pre-wrap break-words">
                  {order.notes || "Tidak ada catatan."}
                </p>
              </div>
            </Section>

            <Section
              title="Referensi Customer"
              description="File referensi yang dikirim customer untuk pengerjaan desain."
              collapsible
            >
              {referenceFiles.length === 0 ? (
                <EmptyState
                  icon="↗"
                  title="Belum ada file referensi"
                  description="File yang dikirim customer akan muncul di bagian ini."
                />
              ) : (
                <div className="file-grid">
                  {referenceFiles.map((file) => (
                    <div key={file.id} className="file-card">
                      {file.url &&
                      isImageFile(file.file_type, file.file_name) ? (
                        <a
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="file-preview"
                        >
                          <img
                            src={file.url}
                            alt={file.file_name}
                            className="h-52 w-full object-contain sm:h-60"
                          />
                        </a>
                      ) : (
                        <div className="file-placeholder">
                          <span>FILE</span>
                          {file.url ? (
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Buka File
                            </a>
                          ) : (
                            <p>Preview tidak tersedia</p>
                          )}
                        </div>
                      )}

                      <div className="file-details">
                        <p>{file.file_name}</p>
                        <small>
                          {formatFileSize(file.file_size)} ·{" "}
                          {formatDate(file.created_at)}
                        </small>
                        {file.url && (
                          <a
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Buka atau unduh file ↗
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Section>

            <Section
              title="Revisi Customer"
              description="Tinjau permintaan revisi dan kelola tindak lanjutnya."
              collapsible
            >
              {loadingRevisions ? (
                <div className="loading-inline">Memuat riwayat revisi...</div>
              ) : revisions.length === 0 ? (
                <EmptyState
                  icon="↻"
                  title="Belum ada pengajuan revisi"
                  description="Riwayat revisi customer akan tampil di sini setelah diajukan."
                />
              ) : (
                <div className="space-y-4">
                  {revisions.map((revision) => {
                    const actionLoading =
                      revisionActions[revision.id] === true;

                    return (
                      <div key={revision.id} className="revision-card">
                        <div className="revision-heading">
                          <div>
                            <h3>Revisi #{revision.revision_number}</h3>
                            <p>Diajukan {formatDate(revision.created_at)}</p>
                          </div>
                          <span
                            className={`status-pill ${getRevisionStatusClass(revision.status)}`}
                          >
                            {getRevisionStatusLabel(revision.status)}
                          </span>
                        </div>

                        <div className="mt-4">
                          <p className="field-eyebrow">PERMINTAAN CUSTOMER</p>
                          <div className="revision-note">
                            {revision.customer_note ||
                              "Tidak ada catatan revisi."}
                          </div>
                        </div>

                        <div className="mt-4">
                          <label
                            htmlFor={`revision-note-${revision.id}`}
                            className="field-label"
                          >
                            Catatan Admin
                          </label>
                          <textarea
                            id={`revision-note-${revision.id}`}
                            value={revisionNotes[revision.id] || ""}
                            onChange={(event) =>
                              setRevisionNotes((current) => ({
                                ...current,
                                [revision.id]: event.target.value,
                              }))
                            }
                            placeholder="Tambahkan catatan untuk revisi ini..."
                            rows={3}
                            className="form-textarea"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSaveRevisionNote(revision)}
                          disabled={actionLoading}
                          className="secondary-button mt-3 w-full"
                        >
                          {actionLoading ? "Menyimpan..." : "Simpan Catatan"}
                        </button>

                        <div className="revision-actions">
                          {revision.status === "pending" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRevisionStatusChange(
                                  revision,
                                  "processing"
                                )
                              }
                              disabled={actionLoading}
                              className="primary-button"
                            >
                              {actionLoading ? "Memproses..." : "Mulai Proses"}
                            </button>
                          )}

                          {revision.status === "processing" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRevisionStatusChange(
                                  revision,
                                  "completed"
                                )
                              }
                              disabled={actionLoading}
                              className="primary-button"
                            >
                              {actionLoading
                                ? "Menyelesaikan..."
                                : "Tandai Selesai"}
                            </button>
                          )}

                          {(revision.status === "pending" ||
                            revision.status === "processing") && (
                            <button
                              type="button"
                              onClick={() =>
                                handleRevisionStatusChange(
                                  revision,
                                  "rejected"
                                )
                              }
                              disabled={actionLoading}
                              className="danger-button"
                            >
                              {actionLoading ? "Memproses..." : "Tolak Revisi"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Section>
          </div>

          <aside className="detail-side-column">
            <Section
              title="Status Pesanan"
              description="Perbarui tahap pengerjaan pesanan jika diperlukan."
            >
              <div className="status-control">
                <div className="flex items-center justify-between gap-3">
                  <label htmlFor="order-status">Status saat ini</label>
                  <span
                    className={`status-pill ${getStatusClass(order.status)}`}
                  >
                    {getStatusLabel(order.status)}
                  </span>
                </div>

                <select
                  id="order-status"
                  value={order.status}
                  onChange={handleStatusChange}
                  disabled={changingStatus}
                  className="form-select"
                >
                  <option value="pending">Pesanan Baru</option>
                  <option value="waiting_dp">Menunggu DP</option>
                  <option value="processing">Diproses</option>
                  <option value="revision">Revisi</option>
                  <option value="waiting_payment">Menunggu Pelunasan</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>

                {changingStatus && (
                  <p className="mt-2 text-xs text-[#777166]">
                    Menyimpan perubahan status...
                  </p>
                )}
              </div>
            </Section>

            {isPackageOrder ? (
              <Section
                title="Pembayaran Paket"
                description="Informasi pembayaran untuk pesanan berbasis kuota paket."
                collapsible
              >
                <div className="package-notice">
                  <span className="package-icon">P</span>
                  <h3>Pesanan Menggunakan Paket</h3>
                  <p>
                    Pesanan ini menggunakan kuota paket customer. Tidak ada
                    tagihan tambahan per desain.
                  </p>
                  <small>
                    Pembayaran paket dikelola melalui bagian Pembayaran Paket
                    di halaman Pesanan.
                  </small>
                </div>
              </Section>
            ) : (
              <Section
                title="Pembayaran"
                description="Kelola harga pesanan serta verifikasi DP dan pelunasan."
                collapsible
              >
                <div className="price-panel">
                  <h3>Harga Pesanan</h3>
                  <p>
                    Atur total harga. Nominal DP dan pelunasan dihitung
                    otomatis 50:50.
                  </p>

                  <label htmlFor="total-price" className="field-label mt-4">
                    Total Harga (Rp)
                  </label>
                  <input
                    id="total-price"
                    type="number"
                    min="0"
                    value={totalInput}
                    onChange={(event) => setTotalInput(event.target.value)}
                    placeholder="Contoh: 150000"
                    className="form-input"
                  />

                  <button
                    type="button"
                    onClick={handleSavePrice}
                    disabled={savingPrice}
                    className="primary-button mt-3 w-full"
                  >
                    {savingPrice ? "Menyimpan..." : "Simpan Harga"}
                  </button>

                  <div className="price-grid">
                    <div>
                      <span>Total Harga</span>
                      <strong>{formatRupiah(order.total_amount)}</strong>
                    </div>
                    <div className="price-highlight">
                      <span>DP 50%</span>
                      <strong>{formatRupiah(order.dp_amount)}</strong>
                    </div>
                    <div>
                      <span>Sisa Pelunasan</span>
                      <strong>{formatRupiah(order.remaining_amount)}</strong>
                    </div>
                  </div>
                </div>

                <div className="payment-panel">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3>{paymentTitle}</h3>
                      <p>
                        {order.status === "waiting_payment"
                          ? "Menampilkan pembayaran pelunasan untuk pesanan ini."
                          : "Detail pembayaran yang dikirim customer."}
                      </p>
                    </div>

                    {payment && (
                      <span
                        className={`status-pill ${getPaymentStatusClass(payment.status)}`}
                      >
                        {getPaymentStatusLabel(payment.status)}
                      </span>
                    )}
                  </div>

                  {loadingPayment ? (
                    <div className="loading-inline mt-4">
                      Memuat data pembayaran...
                    </div>
                  ) : !payment ? (
                    <>
                      <div className="mt-4">
                        <EmptyState
                          icon="Rp"
                          title={
                            order.status === "waiting_payment"
                              ? "Belum ada pembayaran pelunasan"
                              : "Belum ada pembayaran DP"
                          }
                          description={
                            order.status === "waiting_payment"
                              ? "Pastikan customer sudah mengirim pembayaran pelunasan melalui Customer Web."
                              : "Customer belum membuat pembayaran DP."
                          }
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => loadPayment(order.id, order.status)}
                        className="secondary-button mt-3 w-full"
                      >
                        Muat Ulang Pembayaran
                      </button>
                    </>
                  ) : (
                    <div className="mt-4 space-y-4">
                      <div className="payment-info-grid">
                        <div>
                          <span>Metode Pembayaran</span>
                          <strong>{payment.payment_method || "-"}</strong>
                        </div>
                        <div>
                          <span>Jenis Pembayaran</span>
                          <strong>{payment.payment_type || "-"}</strong>
                        </div>
                        <div className="payment-amount">
                          <span>{paymentAmountLabel}</span>
                          <strong>{formatRupiah(payment.amount)}</strong>
                        </div>
                        <div>
                          <span>Waktu Pembayaran</span>
                          <strong>{formatDate(payment.created_at)}</strong>
                        </div>
                      </div>

                      <div>
                        <h4 className="field-label">Bukti Pembayaran</h4>

                        {paymentProof && (
                          <p className="mt-1 break-words text-xs text-[#858074]">
                            {paymentProof.file_name} ·{" "}
                            {formatFileSize(paymentProof.file_size)}
                          </p>
                        )}

                        {!payment.proof_file_id ? (
                          <div className="mt-3">
                            <EmptyState
                              icon="↗"
                              title="Bukti pembayaran belum diupload"
                              description="Menunggu customer mengirim bukti pembayaran."
                            />
                          </div>
                        ) : !paymentProof ? (
                          <div className="notice notice-warning mt-3">
                            <p>
                              Bukti pembayaran terhubung, tetapi file belum
                              dapat ditampilkan.
                            </p>
                            <button
                              type="button"
                              onClick={() =>
                                loadPayment(order.id, order.status)
                              }
                              className="secondary-button mt-3 w-full"
                            >
                              Muat Ulang Bukti
                            </button>
                          </div>
                        ) : (
                          <div className="file-card mt-3">
                            {paymentProof.url &&
                            isImageFile(
                              paymentProof.file_type,
                              paymentProof.file_name
                            ) ? (
                              <div className="file-preview p-3">
                                <a
                                  href={paymentProof.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  <img
                                    src={paymentProof.url}
                                    alt={`Bukti pembayaran ${paymentProof.file_name}`}
                                    className="mx-auto max-h-[450px] w-full rounded-xl object-contain"
                                  />
                                </a>
                              </div>
                            ) : paymentProof.url &&
                              isPdfFile(
                                paymentProof.file_type,
                                paymentProof.file_name
                              ) ? (
                              <div className="p-3">
                                <iframe
                                  src={paymentProof.url}
                                  title={`Bukti pembayaran ${paymentProof.file_name}`}
                                  className="h-[400px] w-full rounded-xl border border-[#e9e3d8] bg-white"
                                />
                              </div>
                            ) : (
                              <div className="file-placeholder">
                                <span>FILE</span>
                                <p>{paymentProof.file_name}</p>
                                {paymentProof.url && (
                                  <a
                                    href={paymentProof.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                  >
                                    Buka Bukti
                                  </a>
                                )}
                              </div>
                            )}

                            <div className="file-details">
                              <p>{paymentProof.file_name}</p>
                              <small>
                                Diupload {formatDate(paymentProof.created_at)}
                              </small>
                              {paymentProof.url && (
                                <a
                                  href={paymentProof.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                >
                                  Buka File ↗
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {payment.status === "pending" &&
                        payment.proof_file_id && (
                          <div className="verification-panel">
                            <h4>
                              Verifikasi{" "}
                              {settlementPayment ? "Pelunasan" : "DP"}
                            </h4>
                            <p>
                              Pastikan nominal dan bukti pembayaran sudah
                              sesuai sebelum melakukan verifikasi.
                            </p>

                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handlePaymentAction("verify")
                                }
                                disabled={paymentAction !== null}
                                className="primary-button"
                              >
                                {paymentAction === "verify"
                                  ? "Memverifikasi..."
                                  : `Verifikasi ${settlementPayment ? "Pelunasan" : "DP"}`}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handlePaymentAction("reject")
                                }
                                disabled={paymentAction !== null}
                                className="danger-button"
                              >
                                {paymentAction === "reject"
                                  ? "Menolak..."
                                  : `Tolak ${settlementPayment ? "Pelunasan" : "DP"}`}
                              </button>
                            </div>
                          </div>
                        )}

                      {payment.status === "verified" && (
                        <div className="notice notice-success">
                          <strong>
                            ✓{" "}
                            {settlementPayment
                              ? "Pembayaran pelunasan"
                              : "Pembayaran DP"}{" "}
                            sudah terverifikasi
                          </strong>
                          {payment.verified_at && (
                            <p className="mt-1">
                              Diverifikasi pada{" "}
                              {formatDate(payment.verified_at)}
                            </p>
                          )}
                        </div>
                      )}

                      {payment.status === "rejected" && (
                        <div className="notice notice-error">
                          <strong>
                            Pembayaran{" "}
                            {settlementPayment ? "pelunasan" : "DP"} ditolak
                          </strong>
                          {payment.verified_at && (
                            <p className="mt-1">
                              Diproses pada {formatDate(payment.verified_at)}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </Section>
            )}

            <Section
              title="Final File"
              description="Upload hasil desain final agar dapat diteruskan kepada customer."
              collapsible
            >
              <div className="upload-panel">
                <div className="upload-icon">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-7 w-7"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M12 16V4m-5 5 5-5 5 5" />
                    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
                  </svg>
                </div>

                <h3>
                  {uploadingFinal
                    ? "Sedang mengupload file..."
                    : "Upload hasil desain final"}
                </h3>
                <p>
                  Pilih file hasil desain yang sudah siap diberikan kepada
                  customer. Maksimal 20 MB.
                </p>

                <label
                  className={`upload-button ${
                    uploadingFinal ? "is-disabled" : ""
                  }`}
                >
                  {uploadingFinal ? "Mengupload..." : "Pilih File Final"}
                  <input
                    type="file"
                    onChange={handleUploadFinalFile}
                    disabled={uploadingFinal}
                    className="hidden"
                  />
                </label>
              </div>
            </Section>
          </aside>
        </div>

        <footer className="detail-footer">
          <div className="footer-mark">PAJARA STUDIO</div>
          <p>Desain yang punya arah.</p>
        </footer>
      </div>

      <DetailStyles />
    </main>
  );
}

function DetailStyles() {
  return (
    <style jsx global>{`
      .detail-page {
        min-height: 100vh;
        padding: 20px 16px calc(115px + env(safe-area-inset-bottom));
        background:
          radial-gradient(
            ellipse at 90% 4%,
            rgba(47, 107, 69, 0.07),
            transparent 28%
          ),
          #f1ece6;
        color: #373b32;
      }

      .detail-shell {
        width: 100%;
        max-width: 1120px;
        margin: 0 auto;
      }

      .detail-hero {
        position: relative;
        isolation: isolate;
        overflow: hidden;
        padding: 19px;
        border: 1px solid rgba(255, 255, 255, 0.15);
        border-radius: 27px;
        color: #fff;
        background:
          radial-gradient(
            circle at 90% 8%,
            rgba(146, 184, 145, 0.25),
            transparent 32%
          ),
          linear-gradient(125deg, #214d32 0%, #2f6b45 58%, #214d32 100%);
        box-shadow: 0 14px 38px rgba(33, 77, 50, 0.14);
      }

      .hero-decoration {
        position: absolute;
        z-index: -1;
        pointer-events: none;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 50%;
      }

      .hero-decoration-one {
        width: 230px;
        height: 230px;
        top: -145px;
        right: -50px;
      }

      .hero-decoration-two {
        width: 160px;
        height: 160px;
        top: -90px;
        right: -12px;
      }

      .hero-decoration-three {
        width: 130px;
        height: 130px;
        bottom: -95px;
        right: 28%;
        background: rgba(255, 255, 255, 0.035);
        border: 0;
      }

      .hero-top {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .hero-brand {
        display: flex;
        align-items: center;
        gap: 11px;
      }

      .hero-logo {
        width: 46px;
        height: 46px;
        flex-shrink: 0;
        overflow: hidden;
        display: grid;
        place-items: center;
        border: 1px solid rgba(255, 255, 255, 0.24);
        border-radius: 15px;
        background: rgba(255, 255, 255, 0.13);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
      }

      .hero-logo img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .hero-brand-text {
        display: flex;
        flex-direction: column;
        gap: 5px;
      }

      .hero-brand-text span {
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 1.5px;
      }

      .hero-brand-text small {
        font-size: 7px;
        letter-spacing: 1px;
        color: rgba(255, 255, 255, 0.65);
      }

      .glass-indicator {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 11px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 30px;
        background: rgba(255, 255, 255, 0.12);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
        color: rgba(255, 255, 255, 0.9);
        font-size: 7px;
        font-weight: 800;
        letter-spacing: 0.7px;
        white-space: nowrap;
      }

      .indicator-dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: #c7dfbd;
        box-shadow: 0 0 8px rgba(199, 223, 189, 0.7);
      }

      .hero-main {
        position: relative;
        z-index: 1;
        margin-top: 28px;
      }

      .back-glass {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        padding: 9px 12px;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 12px;
        background: rgba(255, 255, 255, 0.11);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        color: #fff;
        font-size: 11px;
        font-weight: 700;
        transition: background 0.2s ease;
      }

      .back-glass:hover {
        background: rgba(255, 255, 255, 0.2);
      }

      .hero-eyebrow {
        margin-top: 22px;
        color: rgba(255, 255, 255, 0.65);
        font-size: 8px;
        font-weight: 800;
        letter-spacing: 2px;
      }

      .hero-main h1 {
        margin-top: 8px;
        font-family: Georgia, "Times New Roman", serif;
        font-size: clamp(32px, 6vw, 45px);
        font-weight: 400;
        letter-spacing: -1px;
        line-height: 1.15;
      }

      .hero-code {
        margin-top: 8px;
        color: rgba(255, 255, 255, 0.72);
        font-size: 12px;
        letter-spacing: 0.5px;
      }

      .hero-bottom {
        position: relative;
        z-index: 1;
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 24px;
        padding-top: 17px;
        border-top: 1px solid rgba(255, 255, 255, 0.16);
      }

      .hero-service {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }

      .service-name {
        font-size: 15px;
        font-weight: 800;
      }

      .service-tag {
        padding: 6px 10px;
        border: 1px solid rgba(255, 255, 255, 0.17);
        border-radius: 30px;
        background: rgba(255, 255, 255, 0.12);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: rgba(255, 255, 255, 0.9);
        font-size: 9px;
        font-weight: 700;
      }

      .status-pill {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        width: fit-content;
        padding: 7px 11px;
        border: 1px solid transparent;
        border-radius: 30px;
        font-size: 10px;
        font-weight: 800;
        line-height: 1.3;
        white-space: normal;
      }

      .status-pill .status-dot {
        width: 6px;
        height: 6px;
        flex-shrink: 0;
        border-radius: 50%;
        background: currentColor;
        box-shadow: none;
      }

      .status-green {
        border-color: rgba(34, 128, 77, 0.2);
        background: rgba(225, 244, 230, 0.88);
        color: #267044;
      }

      .status-blue {
        border-color: rgba(50, 105, 174, 0.2);
        background: rgba(229, 239, 252, 0.9);
        color: #3269ae;
      }

      .status-purple {
        border-color: rgba(119, 83, 168, 0.2);
        background: rgba(241, 234, 250, 0.9);
        color: #7753a8;
      }

      .status-red {
        border-color: rgba(186, 65, 65, 0.2);
        background: rgba(253, 234, 232, 0.9);
        color: #b94141;
      }

      .status-amber {
        border-color: rgba(177, 126, 34, 0.2);
        background: rgba(252, 244, 222, 0.92);
        color: #9a6a16;
      }

      .status-neutral {
        border-color: rgba(116, 108, 94, 0.18);
        background: rgba(245, 242, 235, 0.92);
        color: #625d53;
      }

      .feedback {
        display: flex;
        align-items: flex-start;
        gap: 11px;
        margin-top: 16px;
        padding: 13px 15px;
        border: 1px solid;
        border-radius: 16px;
        font-size: 12px;
        line-height: 1.7;
      }

      .feedback > span {
        flex-shrink: 0;
        font-weight: 900;
      }

      .feedback p {
        min-width: 0;
        overflow-wrap: anywhere;
      }

      .feedback-error {
        border-color: #f0c8c4;
        background: #fff1ef;
        color: #a53e37;
      }

      .feedback-success {
        border-color: #c9e1cf;
        background: #eef7f0;
        color: #286c3f;
      }

      .detail-layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        align-items: start;
        gap: 16px;
        margin-top: 18px;
      }

      .detail-main-column,
      .detail-side-column {
        display: flex;
        min-width: 0;
        flex-direction: column;
        gap: 16px;
      }

      .detail-section {
        min-width: 0;
        overflow: hidden;
        border: 1px solid #e7dfd5;
        border-radius: 23px;
        background: rgba(255, 255, 255, 0.9);
        box-shadow: 0 5px 20px rgba(33, 77, 50, 0.035);
        transition:
          border-color 0.2s ease,
          box-shadow 0.2s ease;
      }

      .detail-section:hover {
        border-color: rgba(47, 107, 69, 0.2);
        box-shadow: 0 9px 26px rgba(33, 77, 50, 0.055);
      }

      .section-heading,
      .section-toggle {
        padding: 19px 20px;
      }

      .section-heading {
        border-bottom: 1px solid #eee9df;
      }

      .section-heading h2,
      .section-toggle h2 {
        color: #214d32;
        font-family: Georgia, "Times New Roman", serif;
        font-size: 19px;
        font-weight: 400;
        letter-spacing: -0.2px;
      }

      .section-heading p,
      .section-toggle p {
        margin-top: 5px;
        color: #858074;
        font-size: 11px;
        line-height: 1.7;
      }

      .section-toggle {
        display: flex;
        width: 100%;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        text-align: left;
        transition: background 0.2s ease;
      }

      .section-toggle:hover {
        background: #faf9f6;
      }

      .section-chevron {
        display: flex;
        width: 37px;
        height: 37px;
        flex-shrink: 0;
        align-items: center;
        justify-content: center;
        border: 1px solid rgba(47, 107, 69, 0.1);
        border-radius: 13px;
        background: rgba(47, 107, 69, 0.07);
        color: #2f6b45;
        transition: transform 0.2s ease;
      }

      .section-chevron.is-open {
        transform: rotate(90deg);
      }

      .section-content {
        padding: 18px 20px 20px;
      }

      .info-row {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 12px 0;
        border-bottom: 1px solid #eee9df;
      }

      .info-row:first-child {
        padding-top: 0;
      }

      .info-row:last-child {
        padding-bottom: 0;
        border-bottom: 0;
      }

      .info-row > span:first-child {
        color: #858074;
        font-size: 11px;
      }

      .info-row > span:last-child {
        overflow-wrap: anywhere;
        color: #373b32;
        font-size: 12px;
        font-weight: 700;
      }

      .primary-button,
      .secondary-button,
      .danger-button {
        display: inline-flex;
        min-height: 43px;
        align-items: center;
        justify-content: center;
        gap: 8px;
        padding: 11px 15px;
        border-radius: 13px;
        font-size: 11px;
        font-weight: 800;
        text-align: center;
        transition:
          transform 0.18s ease,
          background 0.18s ease,
          box-shadow 0.18s ease,
          opacity 0.18s ease;
      }

      .primary-button {
        border: 1px solid rgba(255, 255, 255, 0.16);
        background: linear-gradient(135deg, #2f6b45, #214d32);
        box-shadow: 0 5px 13px rgba(33, 77, 50, 0.12);
        color: #fff;
      }

      .primary-button:hover {
        background: linear-gradient(135deg, #285d3b, #183d28);
        box-shadow: 0 7px 18px rgba(33, 77, 50, 0.17);
      }

      .primary-button:active,
      .secondary-button:active,
      .danger-button:active {
        transform: scale(0.98);
      }

      .primary-button:disabled,
      .secondary-button:disabled,
      .danger-button:disabled {
        cursor: not-allowed;
        opacity: 0.55;
      }

      .secondary-button {
        border: 1px solid #ded8cc;
        background: rgba(255, 255, 255, 0.75);
        color: #514c42;
      }

      .secondary-button:hover {
        background: #f5f2ec;
      }

      .danger-button {
        border: 1px solid #efc9c5;
        background: rgba(255, 244, 242, 0.9);
        color: #a53e37;
      }

      .danger-button:hover {
        background: #ffebe8;
      }

      .whatsapp-button {
        width: 100%;
        margin-top: 18px;
      }

      .empty-state {
        padding: 25px 16px;
        border: 1px dashed #e2dbcf;
        border-radius: 17px;
        background: #faf8f4;
        text-align: center;
      }

      .empty-icon {
        display: grid;
        width: 45px;
        height: 45px;
        place-items: center;
        margin: 0 auto;
        border: 1px solid #eee9df;
        border-radius: 15px;
        background: #fff;
        color: #2f6b45;
        font-family: Georgia, serif;
        font-size: 20px;
      }

      .empty-state h3 {
        margin-top: 12px;
        color: #373b32;
        font-size: 12px;
        font-weight: 800;
      }

      .empty-state p {
        max-width: 320px;
        margin: 6px auto 0;
        color: #858074;
        font-size: 11px;
        line-height: 1.8;
      }

      .brief-block {
        padding: 15px;
        border: 1px solid #eee9df;
        border-radius: 16px;
        background: #faf8f4;
      }

      .field-eyebrow {
        margin-bottom: 9px;
        color: #8a6a4a;
        font-size: 8px;
        font-weight: 900;
        letter-spacing: 1.5px;
      }

      .brief-block > p:last-child {
        color: #514c42;
        font-size: 12px;
        line-height: 1.9;
      }

      .field-label {
        display: block;
        color: #514c42;
        font-size: 11px;
        font-weight: 800;
      }

      .form-input,
      .form-select,
      .form-textarea {
        width: 100%;
        min-width: 0;
        border: 1px solid #ded8cc;
        border-radius: 13px;
        outline: none;
        background: #fff;
        color: #373b32;
        font-size: 12px;
        transition:
          border-color 0.2s ease,
          box-shadow 0.2s ease;
      }

      .form-input,
      .form-select {
        min-height: 45px;
        padding: 11px 13px;
      }

      .form-textarea {
        margin-top: 8px;
        padding: 12px 13px;
        resize: vertical;
        line-height: 1.7;
      }

      .form-input:focus,
      .form-select:focus,
      .form-textarea:focus {
        border-color: #2f6b45;
        box-shadow: 0 0 0 3px rgba(47, 107, 69, 0.1);
      }

      .status-control {
        padding: 15px;
        border: 1px solid rgba(47, 107, 69, 0.12);
        border-radius: 17px;
        background: #faf8f4;
      }

      .status-control label {
        color: #514c42;
        font-size: 10px;
        font-weight: 700;
      }

      .status-control select {
        margin-top: 13px;
      }

      .file-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 13px;
      }

      .file-card {
        min-width: 0;
        overflow: hidden;
        border: 1px solid #e9e3d8;
        border-radius: 17px;
        background: #faf8f4;
      }

      .file-preview {
        display: block;
        overflow: hidden;
        background: #f1eee8;
      }

      .file-placeholder {
        display: flex;
        min-height: 150px;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 20px;
        text-align: center;
      }

      .file-placeholder > span {
        display: grid;
        width: 46px;
        height: 46px;
        place-items: center;
        border-radius: 15px;
        background: #edf5ef;
        color: #2f6b45;
        font-family: Georgia, serif;
        font-size: 14px;
        font-weight: 700;
      }

      .file-placeholder p {
        overflow-wrap: anywhere;
        color: #777166;
        font-size: 11px;
      }

      .file-placeholder a,
      .file-details a {
        color: #2f6b45;
        font-size: 11px;
        font-weight: 800;
      }

      .file-details {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 13px;
        border-top: 1px solid #e9e3d8;
      }

      .file-details p {
        overflow-wrap: anywhere;
        color: #373b32;
        font-size: 11px;
        font-weight: 800;
      }

      .file-details small {
        color: #858074;
        font-size: 9px;
        line-height: 1.5;
      }

      .revision-card {
        padding: 15px;
        border: 1px solid #e9e3d8;
        border-radius: 17px;
        background: #faf8f4;
      }

      .revision-heading {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 10px;
      }

      .revision-heading h3 {
        color: #214d32;
        font-family: Georgia, serif;
        font-size: 17px;
      }

      .revision-heading p {
        margin-top: 5px;
        color: #858074;
        font-size: 10px;
      }

      .revision-note {
        padding: 12px;
        border: 1px solid #eee9df;
        border-radius: 12px;
        background: #fff;
        color: #514c42;
        font-size: 11px;
        line-height: 1.8;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }

      .revision-actions {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        margin-top: 10px;
      }

      .price-panel {
        padding: 15px;
        border: 1px solid #e9e3d8;
        border-radius: 17px;
        background: #faf8f4;
      }

      .price-panel h3,
      .payment-panel h3 {
        color: #214d32;
        font-family: Georgia, serif;
        font-size: 17px;
      }

      .price-panel > p,
      .payment-panel > div > div > p {
        margin-top: 5px;
        color: #858074;
        font-size: 10px;
        line-height: 1.7;
      }

      .price-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
        margin-top: 15px;
      }

      .price-grid > div {
        min-width: 0;
        padding: 12px;
        border: 1px solid #e9e3d8;
        border-radius: 13px;
        background: #fff;
      }

      .price-grid span,
      .payment-info-grid span {
        display: block;
        color: #858074;
        font-size: 9px;
      }

      .price-grid strong {
        display: block;
        margin-top: 6px;
        overflow-wrap: anywhere;
        color: #373b32;
        font-size: 13px;
      }

      .price-grid .price-highlight {
        border-color: #d8e6dc;
        background: #f0f7f1;
      }

      .price-grid .price-highlight strong {
        color: #2f6b45;
      }

      .payment-panel {
        margin-top: 16px;
        padding-top: 17px;
        border-top: 1px solid #eee9df;
      }

      .payment-info-grid {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 8px;
      }

      .payment-info-grid > div {
        min-width: 0;
        padding: 12px;
        border: 1px solid #eee9df;
        border-radius: 13px;
        background: #faf8f4;
      }

      .payment-info-grid strong {
        display: block;
        margin-top: 6px;
        overflow-wrap: anywhere;
        color: #373b32;
        font-size: 11px;
        line-height: 1.6;
      }

      .payment-info-grid .payment-amount {
        border-color: #d8e6dc;
        background: #f0f7f1;
      }

      .payment-info-grid .payment-amount strong {
        color: #2f6b45;
        font-size: 15px;
      }

      .verification-panel {
        padding: 14px;
        border: 1px solid #d8e6dc;
        border-radius: 16px;
        background: linear-gradient(
          135deg,
          rgba(240, 247, 241, 0.95),
          rgba(255, 255, 255, 0.9)
        );
      }

      .verification-panel h4 {
        color: #214d32;
        font-size: 12px;
        font-weight: 900;
      }

      .verification-panel > p {
        margin: 5px 0 13px;
        color: #667066;
        font-size: 10px;
        line-height: 1.7;
      }

      .package-notice {
        padding: 17px;
        border: 1px solid #d8e6dc;
        border-radius: 17px;
        background: linear-gradient(
          135deg,
          rgba(237, 245, 239, 0.95),
          rgba(255, 255, 255, 0.9)
        );
      }

      .package-icon {
        display: grid;
        width: 43px;
        height: 43px;
        place-items: center;
        border: 1px solid rgba(47, 107, 69, 0.12);
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.8);
        color: #2f6b45;
        font-family: Georgia, serif;
        font-size: 21px;
      }

      .package-notice h3 {
        margin-top: 13px;
        color: #214d32;
        font-family: Georgia, serif;
        font-size: 17px;
      }

      .package-notice p {
        margin-top: 8px;
        color: #4c6652;
        font-size: 11px;
        line-height: 1.8;
      }

      .package-notice small {
        display: block;
        margin-top: 10px;
        color: #667066;
        font-size: 10px;
        line-height: 1.7;
      }

      .upload-panel {
        padding: 22px 16px;
        border: 1px dashed #cdddcf;
        border-radius: 18px;
        background:
          radial-gradient(
            circle at 50% 0%,
            rgba(47, 107, 69, 0.08),
            transparent 60%
          ),
          #f5f9f5;
        text-align: center;
      }

      .upload-icon {
        display: grid;
        width: 52px;
        height: 52px;
        place-items: center;
        margin: 0 auto;
        border: 1px solid rgba(47, 107, 69, 0.1);
        border-radius: 17px;
        background: rgba(255, 255, 255, 0.78);
        color: #2f6b45;
        box-shadow: 0 5px 15px rgba(33, 77, 50, 0.06);
      }

      .upload-panel h3 {
        margin-top: 13px;
        color: #214d32;
        font-family: Georgia, serif;
        font-size: 17px;
      }

      .upload-panel p {
        max-width: 330px;
        margin: 7px auto 0;
        color: #667066;
        font-size: 10px;
        line-height: 1.8;
      }

      .upload-button {
        display: flex;
        min-height: 44px;
        align-items: center;
        justify-content: center;
        margin-top: 17px;
        padding: 11px 16px;
        border: 1px solid rgba(255, 255, 255, 0.18);
        border-radius: 13px;
        background: linear-gradient(135deg, #2f6b45, #214d32);
        box-shadow: 0 5px 13px rgba(33, 77, 50, 0.12);
        color: #fff;
        font-size: 11px;
        font-weight: 800;
        cursor: pointer;
        transition:
          transform 0.2s ease,
          box-shadow 0.2s ease;
      }

      .upload-button:hover {
        transform: translateY(-1px);
        box-shadow: 0 8px 18px rgba(33, 77, 50, 0.16);
      }

      .upload-button.is-disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }

      .notice {
        padding: 13px;
        border: 1px solid;
        border-radius: 14px;
        font-size: 11px;
        line-height: 1.7;
      }

      .notice-warning {
        border-color: #ead9ae;
        background: #fff8e8;
        color: #8b651b;
      }

      .notice-success {
        border-color: #c9e1cf;
        background: #eef7f0;
        color: #286c3f;
      }

      .notice-error {
        border-color: #efc9c5;
        background: #fff1ef;
        color: #a53e37;
      }

      .loading-inline {
        padding: 18px;
        border: 1px solid #eee9df;
        border-radius: 14px;
        background: #faf8f4;
        color: #777166;
        font-size: 11px;
        text-align: center;
      }

      .detail-footer {
        padding: 22px 10px 0;
        margin-top: 22px;
        border-top: 1px solid #e7dfd5;
        text-align: center;
      }

      .footer-mark {
        color: #214d32;
        font-size: 9px;
        font-weight: 900;
        letter-spacing: 2px;
      }

      .detail-footer p {
        margin-top: 5px;
        color: #9a9488;
        font-size: 10px;
      }

      .error-shell {
        display: grid;
        min-height: 70vh;
        place-items: center;
      }

      .error-card {
        width: 100%;
        max-width: 410px;
        padding: 27px;
        border: 1px solid #e7dfd5;
        border-radius: 24px;
        background: rgba(255, 255, 255, 0.9);
        box-shadow: 0 10px 30px rgba(33, 77, 50, 0.06);
        text-align: center;
      }

      .error-symbol {
        display: grid;
        width: 50px;
        height: 50px;
        place-items: center;
        margin: 0 auto;
        border-radius: 16px;
        background: #fff0ee;
        color: #b94141;
        font-size: 22px;
        font-weight: 900;
      }

      .error-card h1 {
        margin-top: 16px;
        color: #214d32;
        font-family: Georgia, serif;
        font-size: 22px;
      }

      .error-card p {
        margin-top: 8px;
        color: #777166;
        font-size: 11px;
        line-height: 1.8;
        overflow-wrap: anywhere;
      }

      .error-card .primary-button {
        width: 100%;
        margin-top: 20px;
      }

      .skeleton-hero {
        min-height: 270px;
      }

      .skeleton-brand {
        display: flex;
        align-items: center;
        gap: 11px;
      }

      .skeleton-lines {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .skeleton-block {
        border-radius: 20px;
        background: linear-gradient(
          100deg,
          rgba(255, 255, 255, 0.12) 20%,
          rgba(255, 255, 255, 0.34) 45%,
          rgba(255, 255, 255, 0.12) 70%
        );
        background-size: 200% 100%;
        animation: detail-shimmer 1.5s infinite;
      }

      .skeleton-logo {
        width: 46px;
        height: 46px;
        border-radius: 15px;
      }

      .skeleton-line {
        height: 10px;
      }

      .skeleton-pill {
        width: 110px;
        height: 27px;
        margin-top: 25px;
      }

      .skeleton-heading {
        width: 65%;
        height: 34px;
        margin-top: 17px;
      }

      .skeleton-divider {
        height: 1px;
        margin: 23px 0 16px;
        background: rgba(255, 255, 255, 0.16);
      }

      .skeleton-section {
        margin-top: 16px;
        padding: 21px;
        border: 1px solid #e7dfd5;
        border-radius: 22px;
        background: rgba(255, 255, 255, 0.82);
      }

      .skeleton-section .skeleton-block {
        background: linear-gradient(
          100deg,
          rgba(120, 120, 120, 0.09) 20%,
          rgba(255, 255, 255, 0.9) 45%,
          rgba(120, 120, 120, 0.09) 70%
        );
        background-size: 200% 100%;
      }

      .skeleton-section .mt-5 {
        margin-top: 20px;
      }

      .skeleton-section .mt-4 {
        margin-top: 14px;
      }

      .w-20 {
        width: 80px;
      }

      .w-28 {
        width: 112px;
      }

      .w-32 {
        width: 128px;
      }

      .w-36 {
        width: 144px;
      }

      .w-40 {
        width: 160px;
      }

      .w-48 {
        width: 192px;
      }

      .w-3\\/5 {
        width: 60%;
      }

      .w-3\\/4 {
        width: 75%;
      }

      .w-4\\/5 {
        width: 80%;
      }

      .w-full {
        width: 100%;
      }

      @keyframes detail-shimmer {
        to {
          background-position: -200% 0;
        }
      }

      @media (min-width: 640px) {
        .detail-page {
          padding: 28px 25px calc(115px + env(safe-area-inset-bottom));
        }

        .detail-hero {
          padding: 25px 28px;
          border-radius: 29px;
        }

        .hero-main {
          margin-top: 32px;
        }

        .section-heading,
        .section-toggle {
          padding: 21px 23px;
        }

        .section-content {
          padding: 20px 23px 23px;
        }

        .info-row {
          flex-direction: row;
          align-items: flex-start;
          justify-content: space-between;
          gap: 22px;
        }

        .info-row > span:last-child {
          max-width: 65%;
          text-align: right;
        }

        .file-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .price-grid {
          grid-template-columns: repeat(3, minmax(0, 1fr));
        }

        .payment-info-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .revision-actions {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .upload-panel {
          padding: 27px;
        }
      }

      @media (min-width: 960px) {
        .detail-page {
          padding-top: 32px;
        }

        .detail-layout {
          grid-template-columns: minmax(0, 1.15fr) minmax(320px, 0.85fr);
          gap: 18px;
          margin-top: 20px;
        }

        .detail-main-column,
        .detail-side-column {
          gap: 18px;
        }

        .detail-side-column {
          position: sticky;
          top: 20px;
          max-height: calc(100vh - 40px);
          overflow-y: auto;
          padding-right: 3px;
          scrollbar-width: thin;
          scrollbar-color: #d7d0c4 transparent;
        }
      }

      @media (max-width: 390px) {
        .detail-page {
          padding-right: 12px;
          padding-left: 12px;
        }

        .detail-hero {
          padding: 15px;
        }

        .glass-indicator {
          padding: 8px;
          font-size: 6px;
        }

        .hero-brand-text span {
          font-size: 9px;
        }

        .hero-brand-text small {
          font-size: 6px;
        }

        .section-heading,
        .section-toggle {
          padding: 17px;
        }

        .section-content {
          padding: 16px;
        }

        .hero-bottom {
          align-items: flex-start;
          flex-direction: column;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .skeleton-block {
          animation: none;
        }

        .detail-section,
        .primary-button,
        .secondary-button,
        .danger-button,
        .back-glass {
          transition: none;
        }
      }
    `}</style>
  );
}

export default function OrderDetailPage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <OrderDetailContent />
    </Suspense>
  );
}
