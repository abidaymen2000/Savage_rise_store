import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync } from "node:fs"
import { runInNewContext } from "node:vm"
import ts from "typescript"
import * as React from "react"
import * as jsx from "react/jsx-runtime"
import { renderToStaticMarkup } from "react-dom/server"
import * as availability from "../lib/availability.ts"
import * as inventory from "../lib/inventory.ts"
import * as utils from "../lib/utils.ts"
import { cartItemAvailability, refreshCartSelection } from "../lib/cart-availability.ts"

const module = { exports: {} }
const additions = []
const variant = { id: "variant-m", color: "Black", images: [], sizes: [{ size: "M", in_stock: true, stock_available: 12 }] }
const host = tag => ({ children, asChild, size, ...props }) => React.createElement(asChild ? "span" : tag, props, children)
runInNewContext(ts.transpileModule(readFileSync(new URL("../components/storefront/product-card-actions.tsx", import.meta.url), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
}).outputText, { exports: module.exports, require(name) {
  if (name === "react") return { ...React, useState: initial => [initial, () => {}], useRef: value => ({ current: value }), useEffect() {} }
  if (name === "react/jsx-runtime") return jsx
  if (name === "@/lib/availability") return availability
  if (name === "@/lib/inventory") return inventory
  if (name === "@/lib/utils") return utils
  if (name === "@/contexts/CartContext") return { useCart: () => ({ addToCart: (...args) => additions.push(args) }) }
  // A still-available variant must never override the parent's commercial flag.
  if (name === "@/lib/meta-content") return { getFirstAvailableVariantSelection: () => ({ variant, size: variant.sizes[0] }) }
  if (name === "@/components/ui/button") return { Button: host("button") }
  if (name === "next/link") return host("a")
  if (name === "@/components/WishlistButton") return () => null
  if (name === "lucide-react") return { ShoppingBag: () => null }
  throw Error("Unexpected card dependency: " + name)
} })

test("Quick Buy renders disabled and its callback refuses a forced parent even with positive variant stock", () => {
  additions.length = 0
  const product = { id: "product", name: "Synthetic product", status: "active", in_stock: false, forced_sold_out: true, variants: [variant] }
  const element = module.exports.default({ product, href: "/products/synthetic" })
  const html = renderToStaticMarkup(element)
  assert.match(html, /disabled=""[^>]*aria-label="Quick Add to Bag"/)
  assert.match(html, /SOLD OUT/)
  const quick = element.props.children.find(child => child?.props?.["aria-label"] === "Quick Add to Bag")
  quick.props.onClick()
  assert.equal(additions.length, 0)
  const active = module.exports.default({ product: { ...product, in_stock: true, forced_sold_out: false }, href: "/products/synthetic" })
  active.props.children.find(child => child?.props?.["aria-label"] === "Quick Add to Bag").props.onClick()
  assert.equal(additions.length, 1)
})

test("an existing cart refresh keeps its quantities and selection but becomes commercially unavailable", () => {
  const product = { id: "product", status: "active", in_stock: true, variants: [variant] }
  const item = { product, selectedVariant: variant, selectedVariantItemId: variant.id, selectedSize: "M", quantity: 2 }
  const refreshed = refreshCartSelection(item, { ...product, in_stock: false, forced_sold_out: true })
  assert.equal(cartItemAvailability(refreshed), "forced_sold_out")
  assert.equal(refreshed.quantity, 2)
  assert.equal(refreshed.selectedVariantItemId, variant.id)
  assert.equal(refreshed.selectedVariant.sizes[0].stock_available, 12)
  assert.equal(cartItemAvailability(refreshCartSelection(refreshed, product)), "available")
})
