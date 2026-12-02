"use client";

import { useEffect, useRef, useState } from "react";
import { whatsappReceiptLink } from "@/lib/receipt";
import type { ReceiptItem, ReceiptOrder } from "@/lib/types";
import { CheckIcon, CopyIcon, PrintIcon, WhatsAppIcon } from "@/components/Icons";

export default function ReceiptActions({
  order,
  items,
  autoSend,
}: {
  order: ReceiptOrder;
  items: ReceiptItem[];
  autoSend: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const opened = useRef(false);
  const link = whatsappReceiptLink(order, items);

  useEffect(() => {
    if (!autoSend || opened.current) return;
    opened.current = true;
    const t = setTimeout(() => {
      try {
        window.open(link, "_blank", "noopener");
      } catch {
        /* blocked */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [autoSend, link]);

  const copy = async () => {
    try {
      const { buildReceiptMessage } = await import("@/lib/receipt");
      await navigator.clipboard.writeText(buildReceiptMessage(order, items));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="no-print flex flex-col gap-3 sm:flex-row sm:flex-wrap">
      <a href={link} target="_blank" rel="noreferrer" className="btn-gold flex-1 py-4">
        <WhatsAppIcon className="h-4 w-4" /> Send Receipt to AUREV
      </a>
      <button type="button" onClick={copy} className="btn-outline flex-1 py-4">
        {copied ? <CheckIcon className="h-4 w-4" /> : <CopyIcon className="h-4 w-4" />}
        {copied ? "Copied" : "Copy Receipt"}
      </button>
      <button type="button" onClick={() => window.print()} className="btn-outline flex-1 py-4">
        <PrintIcon className="h-4 w-4" /> Print / Save PDF
      </button>
    </div>
  );
}
