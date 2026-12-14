// Admin injection zones the scheduled order pages expose, so other plugins' widgets can target them with type checking.
// No ".before"/".after" zones: the layout composer handles ordering itself.
declare module "@medusajs/admin-shared" {
  interface InjectionZoneRegistry {
    "order_schedule.list": true
    "order_schedule.details": true
    "order_schedule.details.side": true
  }
}

export {}
