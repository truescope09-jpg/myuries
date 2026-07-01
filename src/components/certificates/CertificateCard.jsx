import React from "react";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import { downloadCertificatePdf } from "@/lib/certificatePdf";
import { LogoMark } from "@/components/Logo";

export default function CertificateCard({ certificate }) {
  const { type, student_name, course_name, issue_date, unique_code } = certificate;
  const elId = `cert-${unique_code}`;
  const verifyUrl = `${window.location.origin}/verify/${unique_code}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(verifyUrl)}`;
  const isCompletion = type === "completion";

  return (
    <div className="space-y-3">
      <div
        id={elId}
        className="relative w-full aspect-[1.414/1] bg-white border-8 border-double p-8 flex flex-col items-center justify-center text-center"
        style={{ borderColor: "#0F1F3D" }}
      >
        <div className="absolute top-6 left-6">
          <LogoMark className="w-10 h-10" />
        </div>
        <img src={qrUrl} alt="QR" className="absolute top-6 right-6 w-16 h-16" />
        <p className="uppercase tracking-[0.3em] text-xs mb-4" style={{ color: "#0F1F3D" }}>Mayur Interns</p>
        <h2 className="font-heading text-2xl md:text-3xl font-bold mb-2" style={{ color: "#0F1F3D" }}>
          Certificate of {isCompletion ? "Completion" : "Verification"}
        </h2>
        <p className="text-sm text-muted-foreground mb-6">This certifies that</p>
        <p className="font-heading text-3xl font-bold mb-6" style={{ color: "#F5A623" }}>{student_name}</p>
        <p className="text-sm text-muted-foreground mb-1">
          has successfully {isCompletion ? "completed" : "been verified for"} the course
        </p>
        <p className="font-heading text-xl font-semibold mb-6" style={{ color: "#0F1F3D" }}>{course_name}</p>
        <p className="text-xs text-muted-foreground">Issued on {issue_date}</p>
        <p className="text-xs font-mono text-muted-foreground mt-2">Code: {unique_code}</p>
      </div>
      <Button
        variant="outline"
        className="w-full font-medium"
        onClick={() => downloadCertificatePdf(elId, `${type}-certificate-${unique_code}.pdf`)}
      >
        <Download className="w-4 h-4 mr-2" /> Download {isCompletion ? "Completion" : "Verification"} Certificate
      </Button>
    </div>
  );
}