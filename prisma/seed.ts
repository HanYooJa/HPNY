import { PrismaClient } from "@prisma/client"
import { fakerKO as faker } from "@faker-js/faker"

const prisma = new PrismaClient()
export const CATEGORY = [
  "전망좋은",
  "자연",
  "동굴",
  "캠핑장",
  "방",
  "한옥",
  "해변",
  "국립공원",
  "인기",
  "수영장",
  "농장",
  "통나무집",
  "디자인",
  "스키",
  "호수",
  "키즈",
  "저택",
  "신규",
  "섬",
  "주택",
  "서핑",
  "골프장",
]

const locations = [
  ["서울 마포구 연남동", 37.566, 126.923],
  ["서울 종로구 북촌", 37.582, 126.984],
  ["부산 해운대구", 35.16, 129.16],
  ["제주 제주시 애월읍", 33.46, 126.32],
  ["강원 강릉시", 37.75, 128.88],
] as const

// Unsplash 샘플 사진을 로컬에서 제공해 외부 서비스 장애를 피한다.
const photos = [
  "/images/demo/1564501049412-61c2a3083791.jpg",
  "/images/demo/1566073771259-6a8506099945.jpg",
  "/images/demo/1566665797739-1674de7a421a.jpg",
  "/images/demo/1582719478250-c89cae4dc85b.jpg",
  "/images/demo/1611892440504-42a792e24d32.jpg",
  "/images/demo/1618773928121-c32242e63f39.jpg",
]

async function main() {
  faker.seed(2024)
  const users = Array.from({ length: 10 }, (_, i) => ({
    id: "comma-demo-host-" + i,
    email: "host" + i + "@example.invalid",
    name: faker.person.lastName() + faker.person.firstName(),
    image: "/images/user.png",
    desc: "편안한 여행을 돕는 데모 호스트입니다.",
    role: "SELLER" as const,
  }))
  const rooms = Array.from({ length: 100 }, (_, i) => {
    const [address, lat, lng] = locations[i % locations.length]
    const category = CATEGORY[i % CATEGORY.length]
    return {
      title: address + " 스테이 " + (i + 1),
      images: Array.from(
        { length: 4 },
        (_, j) => photos[(i + j) % photos.length],
      ),
      imageKeys: [],
      address,
      lat,
      lng,
      category,
      desc:
        address + "에서 여유롭게 쉬어 가세요. 포트폴리오용 가상 숙소입니다.",
      bedroomDesc: "침실 1개 · 더블 침대 1개",
      price: faker.number.int({ min: 5, max: 50 }) * 10000,
      freeCancel: faker.datatype.boolean(),
      selfCheckIn: faker.datatype.boolean(),
      officeSpace: faker.datatype.boolean(),
      hasMountainView: faker.datatype.boolean(),
      hasShampoo: faker.datatype.boolean(),
      hasFreeLaundry: faker.datatype.boolean(),
      hasAirConditioner: faker.datatype.boolean(),
      hasWifi: faker.datatype.boolean(),
      hasBarbeque: faker.datatype.boolean(),
      hasFreeParking: faker.datatype.boolean(),
      userId: users[i % users.length].id,
    }
  })
  await prisma.$transaction(async (tx) => {
    if ((await tx.room.count()) || (await tx.user.count())) {
      console.log("기존 사용자 또는 숙소가 있어 생성을 건너뜁니다.")
      return
    }
    await tx.user.createMany({ data: users })
    await tx.room.createMany({ data: rooms })
    console.log("데모 호스트 10명과 숙소 100개를 생성했습니다.")
  })
}

main()
  .catch((error) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
