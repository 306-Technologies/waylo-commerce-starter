import { fillEmptyFields, toApplicationFields } from "../fields"

describe("fillEmptyFields", () => {
  it("fills empty fields from the document", () => {
    expect(fillEmptyFields({ phone: "555" }, { company_name: "Northwind", tax_id: "35-1" })).toEqual({
      phone: "555",
      company_name: "Northwind",
      tax_id: "35-1",
    })
  })

  it("keeps what the applicant entered", () => {
    expect(fillEmptyFields({ company_name: "Northwind Supply" }, { company_name: "NORTHWIND LLC" })).toEqual({
      company_name: "Northwind Supply",
    })
  })
})

describe("toApplicationFields", () => {
  it("keeps known text fields only, trimmed", () => {
    expect(toApplicationFields({ company_name: " Northwind ", unknown: "x", city: 4, phone: "" })).toEqual({
      company_name: "Northwind",
    })
  })

  it("reads anything else as empty", () => {
    expect(toApplicationFields(null)).toEqual({})
  })
})
