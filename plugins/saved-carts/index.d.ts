// Admin injection zones the saved cart page exposes, so other plugins' widgets can target them with type checking.
// No ".before"/".after" zones: the layout composer handles ordering itself.
declare module "@medusajs/admin-shared" {
  interface InjectionZoneRegistry {
    "saved_cart.details": true
    "saved_cart.details.side": true
  }
}

export {}
