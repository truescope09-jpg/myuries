import React from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { LogoMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#0F1F3D]"
      style={{ background: "radial-gradient(circle at center, #1e293b 0%, #0F1F3D 100%)" }}
    >
      <motion.div className="relative flex flex-col items-center gap-6 px-4 text-center">
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.3, 1.6, 1] }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          className="absolute rounded-full"
          style={{ width: 160, height: 160, border: "1px solid #F5A623", opacity: 0.4 }}
        />
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.4, 1], opacity: [0, 0.6, 0] }}
          transition={{ duration: 1.4, ease: "easeOut", delay: 0.1 }}
          className="absolute rounded-full"
          style={{ width: 110, height: 110, background: "#F5A623" }}
        />
        <motion.div
          initial={{ scale: 0.3, opacity: 0, rotate: -180 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <LogoMark className="w-28 h-28" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 16, letterSpacing: "0.1em" }}
          animate={{ opacity: 1, y: 0, letterSpacing: "0.02em" }}
          transition={{ delay: 0.55, duration: 0.7, ease: "easeOut" }}
          className="font-heading text-5xl md:text-7xl font-extrabold tracking-tighter"
          style={{ color: "#F5A623" }}
        >
          Mayur Interns
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          className="text-sm uppercase tracking-[0.3em] text-white/70"
        >
          Academic Excellence, Verified
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.6 }}
        >
          <Button
            onClick={() => navigate("/home")}
            className="h-12 px-8 font-medium mt-2"
            style={{ backgroundColor: "#F5A623", color: "#0F1F3D" }}
          >
            Enter Portal <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}