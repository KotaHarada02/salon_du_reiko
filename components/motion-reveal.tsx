"use client"

import { MotionConfig, motion, type Variants } from "framer-motion"
import type { CSSProperties, ReactNode } from "react"

const revealVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
}

const groupVariants: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
}

// 端末の「視差効果を減らす」がオンのときは、MotionConfig が移動だけを止める。
// ここで別の要素に切り替えると、書き出した HTML の opacity: 0 が残って中身が見えなくなる
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode
  className?: string
  delay?: number
}) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        variants={revealVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -40px 0px" }}
        transition={{ delay }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  )
}

export function RevealGroup({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        style={style}
        variants={groupVariants}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "0px 0px -40px 0px" }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  )
}

export function RevealItem({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div variants={revealVariants} className={className}>
      {children}
    </motion.div>
  )
}
