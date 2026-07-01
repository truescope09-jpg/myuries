import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldX, Loader2, Search } from "lucide-react";

export default function VerifyCertificate() {
  const { code: codeParam } = useParams();
  const [code, setCode] = useState(codeParam || "");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleVerify = async (e) => {
    e?.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
    setSearched(true);
    try {
      const certs = await base44.entities.Certificate.filter({ unique_code: code.trim() });
      const cert = certs?.[0];
      setResult(
        cert
          ? {
              found: true,
              type: cert.type,
              student_name: cert.student_name,
              course_name: cert.course_name,
              issue_date: cert.issue_date,
              unique_code: cert.unique_code,
            }
          : { found: false }
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (codeParam) handleVerify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeParam]);

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <h1 className="font-heading text-3xl font-bold text-center mb-2">Verify Certificate</h1>
      <p className="text-muted-foreground text-center mb-8">Enter a certificate code to confirm its authenticity.</p>

      <form onSubmit={handleVerify} className="flex gap-2 mb-8">
        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. CMP-XXXXX-XXXXX" className="h-12" />
        <Button type="submit" className="h-12 px-6 font-medium" disabled={loading}>
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </form>

      {searched && !loading && result && (
        result.found ? (
          <div className="bg-card border border-emerald-200 rounded-2xl p-8 text-center">
            <ShieldCheck className="w-10 h-10 text-emerald-600 mx-auto mb-4" />
            <p className="font-heading text-xl font-bold mb-1">Certificate Verified</p>
            <p className="text-sm text-muted-foreground mb-4 capitalize">{result.type} Certificate</p>
            <p className="font-heading text-2xl font-bold mb-2" style={{ color: "#F5A623" }}>{result.student_name}</p>
            <p className="text-sm text-muted-foreground">{result.course_name}</p>
            <p className="text-xs text-muted-foreground mt-2">Issued on {result.issue_date}</p>
            <p className="text-xs font-mono text-muted-foreground mt-4">{result.unique_code}</p>
          </div>
        ) : (
          <div className="bg-card border border-destructive/30 rounded-2xl p-8 text-center">
            <ShieldX className="w-10 h-10 text-destructive mx-auto mb-4" />
            <p className="font-heading text-xl font-bold">Certificate Not Found</p>
            <p className="text-sm text-muted-foreground mt-2">Please check the code and try again.</p>
          </div>
        )
      )}
    </div>
  );
}