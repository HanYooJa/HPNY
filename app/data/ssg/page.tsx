async function getData() {
  const res = await fetch(
    "https://www.random.org/integers/?num=1&min=1&max=100&col=1&base=10&format=plain",
    {
      cache: "force-cache",
      signal: AbortSignal.timeout(4000),
    },
  )

  if (!res.ok) {
    throw new Error("Failed to fetch data")
  }

  return res.json()
}

export default async function Page() {
  const data = await getData().catch(() => Math.floor(Math.random() * 100) + 1)

  return (
    <main className="text-center min-h-screen py-40">
      <h1 className="font-bold text-xl">SSG</h1>
      <h2>number: {data}</h2>
    </main>
  )
}
