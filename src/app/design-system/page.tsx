"use client";

import { VibeButton } from "@/components/ui/vibe-button";
import { VibeInput } from "@/components/ui/vibe-input";
import { VibeCard } from "@/components/ui/vibe-card";
import { VibeBadge } from "@/components/ui/vibe-badge";
import { VibeTextarea } from "@/components/ui/vibe-textarea";
import { VibeHeader, VibeMain, VibeFooter } from "@/components/ui/vibe-layout";
import { VibeDialog } from "@/components/ui/vibe-dialog";
import { VibeKeypad } from "@/components/ui/vibe-keypad";
import { VibeEqualizer, VibeVoicePulse } from "@/components/ui/vibe-visualizer";
import {
  User,
  ArrowLeft,
  Check,
  Smartphone,
  Palette,
  Type,
  Layout,
  Component,
  Info,
  Cpu,
  Mic2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DesignSystemPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [keypadValue, setKeypadValue] = useState("");
  const [volume, setVolume] = useState(0.5);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 flex flex-col">
      <VibeHeader>
        <div className="flex items-center gap-6">
          <Link href="/">
            <button className="p-3 hover:bg-zinc-100 rounded-full transition-all group">
              <ArrowLeft
                size={20}
                className="text-zinc-400 group-hover:text-zinc-900"
              />
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase">
              Design System
            </h1>
            <p className="text-[10px] text-zinc-400 font-black uppercase tracking-[0.4em] mt-1">
              Minimal Gray v1.5 • Structured Variants
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <VibeBadge variant="live" dot>
            System Live
          </VibeBadge>
          <VibeBadge variant="primary">v0.37.2</VibeBadge>
        </div>
      </VibeHeader>

      <VibeMain wide>
        <div className="space-y-32">
          {/* 01. COLOR PALETTE */}
          <section className="space-y-12">
            <div className="flex items-center gap-4 border-b border-zinc-200 pb-6">
              <div className="p-3 bg-zinc-700 rounded-2xl text-white">
                <Palette size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  01. Color Palette
                </h2>
                <p className="text-sm text-zinc-400 font-bold tracking-tight">
                  Minimal Gray 핵심 색상 체계 (UI + Metadata/Badge)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-6">
              {[
                {
                  name: "Background",
                  class: "bg-zinc-50",
                  hex: "#FAFAFA",
                  role: "전체 배경",
                },
                {
                  name: "Surface",
                  class: "bg-white",
                  hex: "#FFFFFF",
                  role: "카드/입력창",
                },
                {
                  name: "Primary",
                  class: "bg-zinc-700",
                  hex: "#3F3F46",
                  role: "핵심 버튼/배지",
                },
                {
                  name: "Muted",
                  class: "bg-zinc-100",
                  hex: "#F4F4F5",
                  role: "보조 버튼/호버",
                },
                {
                  name: "Border",
                  class: "bg-zinc-200",
                  hex: "#E4E4E7",
                  role: "구분선/경계",
                },
                {
                  name: "Metadata",
                  class: "bg-zinc-400",
                  hex: "#A1A1AA",
                  role: "푸터/보조 정보",
                },
              ].map((color) => (
                <div key={color.name} className="space-y-3">
                  <div
                    className={`h-24 rounded-[24px] ${color.class} border border-zinc-200/50 shadow-sm flex items-end p-5`}
                  >
                    <span
                      className={`text-[10px] font-black uppercase ${color.name === "Background" || color.name === "Surface" ? "text-zinc-900" : "text-white"}`}
                    >
                      {color.hex}
                    </span>
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-tight">
                    {color.name}
                  </h3>
                  <p className="text-[9px] text-zinc-400 font-bold">
                    {color.role}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 02. TYPOGRAPHY */}
          <section className="space-y-12">
            <div className="flex items-center gap-4 border-b border-zinc-200 pb-6">
              <div className="p-3 bg-zinc-700 rounded-2xl text-white">
                <Type size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  02. Typography
                </h2>
                <p className="text-sm text-zinc-400 font-bold tracking-tight">
                  폰트 패밀리 및 사이즈/무게 스펙
                </p>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              <div className="bg-white p-6 rounded-2xl border border-zinc-100 self-start">
                <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-2">
                  Primary Font
                </p>
                <p className="text-xl font-bold">Inter / Pretendard</p>
                <p className="text-xs text-zinc-500 mt-1">
                  영문: Inter (Default)
                  <br />
                  한글: Pretendard
                </p>
              </div>
              <div className="col-span-2 bg-white rounded-[32px] border border-zinc-100 p-8 space-y-4">
                {[
                  {
                    tag: "Display",
                    size: "6xl",
                    weight: "Black",
                    color: "Zinc-900",
                    example: "Vibe AI",
                  },
                  {
                    tag: "Heading",
                    size: "4xl",
                    weight: "Black",
                    color: "Zinc-900",
                    example: "실시간 면접",
                  },
                  {
                    tag: "Body",
                    size: "lg",
                    weight: "Bold",
                    color: "Zinc-500",
                    example: "본문 텍스트",
                  },
                  {
                    tag: "Metadata",
                    size: "10px",
                    weight: "Black",
                    color: "Zinc-400",
                    example: "보조 정보",
                  },
                ].map((s) => (
                  <div
                    key={s.tag}
                    className="flex items-center justify-between border-b border-zinc-50 pb-3"
                  >
                    <div className="flex flex-col">
                      <span className="font-black text-xs uppercase tracking-widest">
                        {s.tag}
                      </span>
                      <span className="text-sm">{s.example}</span>
                    </div>
                    <div className="flex gap-4 font-mono text-xs font-bold text-zinc-600">
                      <span>{s.size}</span>
                      <span>{s.weight}</span>
                      <span className="text-zinc-400 uppercase">{s.color}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 03. UI COMPONENTS */}
          <section className="space-y-12">
            <div className="flex items-center gap-4 border-b border-zinc-200 pb-6">
              <div className="p-3 bg-zinc-700 rounded-2xl text-white">
                <Component size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  03. UI Components
                </h2>
                <p className="text-sm text-zinc-400 font-bold tracking-tight">
                  tailwind-variants 기반의 구조적 설계
                </p>
              </div>
            </div>
            <div className="grid gap-20">
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                  <Info size={14} /> Buttons & Variants
                </h3>
                <div className="flex flex-wrap gap-6 items-center">
                  <VibeButton variant="primary" size="lg">
                    Primary Action
                  </VibeButton>
                  <VibeButton variant="secondary" size="lg">
                    Secondary
                  </VibeButton>
                  <VibeButton variant="outline">Outline Style</VibeButton>
                  <VibeButton variant="ghost">Ghost Button</VibeButton>
                  <VibeButton variant="danger" size="sm">
                    Danger
                  </VibeButton>
                </div>
              </div>
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                  <Info size={14} /> Input & Forms
                </h3>
                <div className="grid md:grid-cols-2 gap-8">
                  <VibeInput
                    placeholder="지원자 성함"
                    icon={<User size={20} />}
                  />
                  <VibeInput
                    placeholder="휴대폰 번호 (- 제외)"
                    icon={<Smartphone size={20} />}
                  />
                  <VibeInput
                    placeholder="필수 입력 항목입니다"
                    error
                    icon={<Info size={20} />}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  <VibeTextarea placeholder="상세 피드백 및 면접 소감..." />
                </div>
              </div>

              {/* Cards & Elevation */}
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                  <Info size={14} /> Cards & Elevation
                </h3>
                <div className="grid md:grid-cols-3 gap-8">
                  <VibeCard
                    header={<h4 className="font-bold">Default Card</h4>}
                  >
                    <p className="text-sm text-zinc-500">
                      기본적인 카드 형태입니다. 테두리와 여백이 규격화되어
                      있습니다.
                    </p>
                  </VibeCard>
                  <VibeCard
                    variant="elevated"
                    header={<h4 className="font-bold">Elevated Card</h4>}
                    footer={
                      <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                        Action Required
                      </span>
                    }
                  >
                    <p className="text-sm text-zinc-500">
                      그림자가 강조된 카드 형태입니다. 중요한 정보를 담을 때
                      사용합니다.
                    </p>
                  </VibeCard>
                  <VibeCard
                    variant="active"
                    header={<h4 className="font-bold">Active State</h4>}
                  >
                    <p className="text-sm text-zinc-900">
                      활성화된 상태의 카드입니다. 현재 조작 중인 영역을
                      표시합니다.
                    </p>
                  </VibeCard>
                </div>
              </div>

              {/* Badges & Status */}
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                  <Info size={14} /> Badges & Status
                </h3>
                <div className="flex flex-wrap gap-6 items-center">
                  <VibeBadge variant="default">System Idle</VibeBadge>
                  <VibeBadge variant="live" dot>
                    Live Session
                  </VibeBadge>
                  <VibeBadge variant="warning">Low Signal</VibeBadge>
                  <VibeBadge variant="error">Connection Lost</VibeBadge>
                  <VibeBadge variant="outline">v1.2.0</VibeBadge>
                </div>
              </div>

              {/* Overlays & Dialogs */}
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                  <Info size={14} /> Overlays & Dialogs
                </h3>
                <div className="flex gap-4">
                  <VibeButton onClick={() => setIsDialogOpen(true)}>
                    Open Modal Dialog
                  </VibeButton>
                  <VibeDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    title="Design System Dialog"
                    footer={
                      <div className="flex gap-3">
                        <VibeButton
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Cancel
                        </VibeButton>
                        <VibeButton
                          variant="primary"
                          size="sm"
                          onClick={() => setIsDialogOpen(false)}
                        >
                          Confirm
                        </VibeButton>
                      </div>
                    }
                  >
                    <div className="space-y-4">
                      <p className="text-sm text-zinc-600 leading-relaxed">
                        이것은 프로젝트의 표준 다이얼로그 컴포넌트입니다.
                        Glassmorphism 배경과 깔끔한 타이포그래피를 제공합니다.
                      </p>
                      <div className="p-6 bg-zinc-50 rounded-2xl border border-zinc-100">
                        <p className="text-xs font-bold text-zinc-500 italic">
                          AI 면접 시스템의 정체성을 담았습니다.
                        </p>
                      </div>
                    </div>
                  </VibeDialog>
                </div>
              </div>
            </div>
          </section>

          {/* 04. INTERACTIVE CORE */}
          <section className="space-y-12">
            <div className="flex items-center gap-4 border-b border-zinc-200 pb-6">
              <div className="p-3 bg-zinc-700 rounded-2xl text-white">
                <Cpu size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  04. Interactive Core
                </h2>
                <p className="text-sm text-zinc-400 font-bold tracking-tight">
                  비주얼 피드백 및 인터랙티브 시뮬레이터
                </p>
              </div>
            </div>
            <div className="grid lg:grid-cols-2 gap-24">
              <div className="space-y-10">
                <div className="flex justify-between items-end border-b border-zinc-100 pb-4">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                    <Mic2 size={14} /> Voice Visualizers
                  </h3>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={(e) => setVolume(parseFloat(e.target.value))}
                      className="w-32 accent-zinc-700"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-10">
                  <div className="bg-white p-12 rounded-[40px] border border-zinc-100 flex flex-col items-center justify-center gap-8 shadow-inner group">
                    <div className="relative flex items-center justify-center">
                      <VibeVoicePulse volume={volume} active={volume > 0} />
                    </div>
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">
                      Voice Pulse
                    </p>
                  </div>
                  <div className="bg-white p-12 rounded-[40px] border border-zinc-100 flex flex-col items-center justify-center gap-8 shadow-inner">
                    <VibeEqualizer volume={volume} count={16} />
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400">
                      Equalizer
                    </p>
                  </div>
                </div>
              </div>
              <div className="space-y-10">
                <div className="flex justify-between items-end border-b border-zinc-100 pb-4">
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400 flex items-center gap-2">
                    <Smartphone size={14} /> Galaxy One UI Keypad
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                      Input Preview
                    </span>
                    <div className="px-4 py-1.5 bg-zinc-100 rounded-full text-sm font-black tracking-widest font-mono text-zinc-700">
                      {keypadValue || "---"}
                    </div>
                  </div>
                </div>
                <div className="bg-white p-12 rounded-[40px] border border-zinc-100 shadow-xl flex items-center justify-center">
                  <div className="w-full max-w-[240px]">
                    <VibeKeypad
                      onNumberClick={(n) =>
                        setKeypadValue((prev) => (prev + n).slice(0, 11))
                      }
                      onDeleteClick={() =>
                        setKeypadValue((prev) => prev.slice(0, -1))
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 05. LAYOUT & SPACING */}
          <section className="space-y-12">
            <div className="flex items-center gap-4 border-b border-zinc-200 pb-6">
              <div className="p-3 bg-zinc-700 rounded-2xl text-white">
                <Layout size={24} />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tighter">
                  05. Layout & Spacing
                </h2>
                <p className="text-sm text-zinc-400 font-bold tracking-tight">
                  오픈형 레이아웃 구조와 정규화된 간격 시스템
                </p>
              </div>
            </div>
            <div className="grid gap-16">
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400">
                  Spacing Scale (Padding/Gap)
                </h3>
                <div className="space-y-4">
                  {[
                    { l: "Section Gap (32)", s: "h-32", v: "128px" },
                    { l: "Component Gap (12)", s: "h-12", v: "48px" },
                    { l: "Inner Padding (8)", s: "h-8", v: "32px" },
                  ].map((s) => (
                    <div key={s.l} className="flex items-center gap-6">
                      <div className="w-40 text-[10px] font-black uppercase tracking-widest text-zinc-500">
                        {s.l}
                      </div>
                      <div
                        className={`${s.s} bg-zinc-200 rounded-full flex-1`}
                      />
                      <div className="w-20 text-[10px] font-bold text-zinc-400 text-right">
                        {s.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-8">
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-400">
                  Open Layout Structure
                </h3>
                <div className="p-10 bg-zinc-100/50 rounded-[40px] border border-zinc-200">
                  <div className="aspect-[16/9] bg-white rounded-3xl border border-zinc-200 flex flex-col overflow-hidden">
                    <div className="h-10 border-b border-zinc-200 bg-zinc-50 flex items-center px-6">
                      <div className="w-16 h-2 bg-zinc-300 rounded-full" />
                    </div>
                    <div className="flex-1 flex flex-col items-center pt-8 bg-white">
                      <div className="w-[45%] h-full border-x-2 border-dashed border-zinc-200 pt-4 px-6 space-y-4">
                        <div className="h-6 bg-zinc-100 rounded-lg w-full" />
                        <div className="h-32 bg-zinc-100 rounded-3xl w-full" />
                      </div>
                    </div>
                    <div className="h-8 border-t border-zinc-200 bg-zinc-50 flex items-center justify-center">
                      <div className="w-24 h-1.5 bg-zinc-200 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </VibeMain>

      <VibeFooter>
        Vibe AI Interview Design Protocol • Minimal Gray System • 2026
      </VibeFooter>
    </div>
  );
}
