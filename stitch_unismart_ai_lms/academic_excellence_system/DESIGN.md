---
name: Academic Excellence System
colors:
  surface: '#f9f9ff'
  surface-dim: '#d3daea'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eefe'
  surface-container-high: '#e2e8f8'
  surface-container-highest: '#dce2f3'
  on-surface: '#151c27'
  on-surface-variant: '#464555'
  inverse-surface: '#2a313d'
  inverse-on-surface: '#ebf1ff'
  outline: '#777587'
  outline-variant: '#c7c4d8'
  surface-tint: '#4d44e3'
  primary: '#3525cd'
  on-primary: '#ffffff'
  primary-container: '#4f46e5'
  on-primary-container: '#dad7ff'
  inverse-primary: '#c3c0ff'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#6b00b7'
  on-tertiary: '#ffffff'
  tertiary-container: '#862dd4'
  on-tertiary-container: '#ebd2ff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c3c0ff'
  on-primary-fixed: '#0f0069'
  on-primary-fixed-variant: '#3323cc'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#f0dbff'
  tertiary-fixed-dim: '#ddb7ff'
  on-tertiary-fixed: '#2c0051'
  on-tertiary-fixed-variant: '#6900b3'
  background: '#f9f9ff'
  on-background: '#151c27'
  surface-variant: '#dce2f3'
typography:
  headline-xl:
    fontFamily: Manrope
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  headline-lg-mobile:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
  headline-md-mobile:
    fontFamily: Manrope
    fontSize: 22px
    fontWeight: '600'
    lineHeight: 30px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 8px
  xs: 4px
  sm: 12px
  md: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 32px
  max-width: 1440px
---

## Brand & Style
The design system is engineered for high-performance academic environments, focusing on faculty productivity and cognitive ease. The brand personality is **authoritative yet approachable**, blending the prestige of traditional academia with the efficiency of modern SaaS. 

The visual style is a hybrid of **Minimalism** and **Corporate Modern**. It prioritizes clarity over decoration, utilizing generous whitespace and a rigorous grid to organize complex data. The aesthetic is inspired by institutional tools that disappear into the workflow, fostering a sense of calm organization and professional trust.

## Colors
This design system utilizes a structured palette to indicate hierarchy and functional intent:
- **Primary (Indigo):** Used for primary actions, active navigation states, and brand presence. It conveys stability and intelligence.
- **Secondary (Emerald):** Reserved for success states, growth indicators, and secondary calls to action.
- **Accent (Purple):** Used sparingly for specialized academic features, such as research highlights or "insight" notifications.
- **Neutrals:** A range of cool grays provides the scaffolding for the UI, ensuring that content remains the focal point.

The default mode is **Light**, utilizing a "Soft White" background to reduce eye strain during long-term usage, with pure white surfaces used for content cards to create subtle separation.

## Typography
The typography system uses **Manrope** for headlines to provide a modern, geometric clarity that feels professional yet contemporary. For all functional text, body copy, and data-heavy tables, **Inter** is used due to its exceptional legibility and systematic performance.

Hierarchy is established through consistent weight stepping and tight line-height ratios. In mobile views, large headlines scale down to ensure content density remains appropriate for smaller viewports.

## Layout & Spacing
The design system employs a **12-column fluid grid** for dashboard views and a **centered fixed grid** (max-width 1440px) for document-heavy pages to maintain readability. 

Spacing follows a strict **8px linear scale**, ensuring consistent rhythm across all components. 
- **Desktop:** 32px side margins with 24px gutters.
- **Tablet:** 24px side margins with 16px gutters.
- **Mobile:** 16px side margins with 12px gutters.

Large sections are separated by `xxl` (48px) units, while related form elements or list items use `sm` (12px) to signify relationship proximity.

## Elevation & Depth
This design system avoids heavy shadows in favor of **Tonal Layers** and **Low-Contrast Outlines**. Depth is communicated through surface color shifts rather than physical distance.

- **Level 0 (Background):** `#f9fafb` - The canvas of the application.
- **Level 1 (Cards/Surfaces):** `#ffffff` with a 1px border (`#e5e7eb`). No shadow.
- **Level 2 (Hover/Active):** `#ffffff` with a very soft, ambient shadow (0px 4px 6px rgba(0,0,0,0.05)) to indicate interactivity.
- **Level 3 (Modals/Popovers):** Pure white with a medium-diffused shadow (0px 10px 15px rgba(0,0,0,0.1)) to isolate the element from the background.

Borders are the primary method of separation, maintaining a crisp, architectural feel.

## Shapes
The shape language is **Rounded (Level 2)**, utilizing an 8px (0.5rem) base radius. This provides a approachable, modern feel that softens the "institutional" nature of the product without appearing overly playful or consumer-focused.

- **Small Components (Buttons, Inputs):** 8px radius.
- **Medium Components (Cards, Modals):** 16px radius (`rounded-lg`).
- **Large Components (Main Content Areas):** 24px radius (`rounded-xl`).

## Components
Consistent styling across the application is maintained through these component specifications:

- **Buttons:** Primary buttons use the Indigo color with white text. Secondary buttons use a light gray ghost style with Indigo text. All buttons have a minimum height of 40px for touch targets and professional presence.
- **Cards:** Cards are the primary container. They feature a 1px border (`#e5e7eb`), no default shadow, and 24px internal padding.
- **Input Fields:** Use a subtle light-gray fill (`#f3f4f6`) that turns white on focus with a 2px Indigo border. Labels are always positioned above the input in `label-md` style.
- **Chips/Tags:** Used for academic subjects or status. These utilize low-opacity versions of the primary/secondary/accent colors (e.g., Emerald at 10% opacity for "Completed" status).
- **Lists:** Clean rows separated by 1px horizontal lines. High-contrast typography for the title and secondary text in `body-sm` neutral gray.
- **Data Tables:** Strict, minimalist tables with no vertical lines. Header cells use `label-sm` with a light gray background.