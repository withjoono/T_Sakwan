import { Bullets, FaqList, Section, SubHeading, Table } from "@/app/admission/_components"
import { FeatureGuide, SCHOOL_LINKS } from "@/components/feature-guide"
import { EXAM_COMPARE, HUB_FAQ, QUOTA_COMPARE, SCHOOL_LIST, SIMULTANEOUS_EXAM } from "@/lib/admission"

export const ONECHA_FAQ = [
  {
    q: "왜 합격·불합격이 나오지 않나요?",
    a: "사관학교는 본인의 1차 성적은 알려 주지만 모집단위별 합격선은 발표하지 않습니다. T사관은 검증된 합격선 자료를 확보하기 전에는 합격·불합격을 판정하지 않고, 환산점수와 같은 모집단위 제출자 가운데 위치만 보여 줍니다.",
  },
  {
    q: "계산에 쓰는 표본은 몇 명인가요?",
    a: "2026년 12월 29일 기준 2027학년도 가채점 제출은 50건이 안 되고, 계열과 성별로 나누면 각각 20건 이하입니다. 통계로 보기에는 적은 수라 환산점수와 위치는 참고용입니다. 결과 화면에 내 모집단위의 제출 인원을 함께 표시합니다.",
  },
  HUB_FAQ[4],
  HUB_FAQ[0],
  HUB_FAQ[2],
]

const LIMITS = {
  head: ["항목", "지금 보여 주는 것", "한계"],
  rows: [
    ["환산점수", "국어·영어·수학 원점수를 평균 100, 표준편차 20의 표준점수로 바꾼 값", "평균과 표준편차는 전체 응시자의 통계라 알 수 없어, 제출된 점수로 추정합니다"],
    ["내 위치", "같은 계열·성별 제출자 가운데 상위 몇 %인지", "2027학년도 제출은 50건 미만, 모집단위별 20건 이하 (2026-12-29)"],
    ["합격·불합격", "판정하지 않음", "검증된 합격선 자료를 확보한 뒤 표시합니다"],
    ["해군사관학교", "표준점수 합", "요강은 과목별 최고 표준점수로 나눈 100점 환산을 씁니다. 그 값은 아직 계산하지 않습니다"],
    ["경찰대학", "계산하지 않음", "경찰대 1차는 원점수 총점으로 뽑습니다"],
  ],
}

export default function OneChaGuide() {
  return (
    <FeatureGuide
      eyebrow="1차 합불 예측 가이드"
      title="사관학교 1차 시험, 합격과 불합격은 어떻게 갈리나"
      lead="가채점 원점수만으로는 합격 여부를 알 수 없습니다. 사관학교 4곳은 원점수를 표준점수로 환산한 뒤 계열·성별 모집단위별로 정해진 배수 안에 들어야 1차를 통과하고, 경찰대는 원점수 총점으로 일괄 6배수를 뽑습니다. 아래는 각 학교 2027학년도 모집요강에 적힌 기준입니다."
      links={[["1차 기출 OMR 채점", "/mock/past"], ["모의고사", "/mock"], ...SCHOOL_LINKS]}
    >
      <Section id="limits" title="이 계산기로 알 수 있는 것과 없는 것" lead="표본이 적어 결과는 참고용입니다. 합격·불합격은 판정하지 않습니다.">
        <Table data={LIMITS} />
      </Section>
      <Section title="5개 기관 1차 시험 비교" lead={SIMULTANEOUS_EXAM.headline}>
        <Table data={EXAM_COMPARE} />
      </Section>
      <Section
        title="모집단위별 1차 합격 배수"
        lead="1차 합격 인원은 모집정원에 배수를 곱해 정합니다. 같은 점수라도 지원한 계열·성별에 따라 결과가 달라지는 이유입니다."
      >
        <Table data={QUOTA_COMPARE} />
      </Section>
      <Section
        title="학교별 1차 점수 산출 방식"
        lead="각 학교 2027학년도 모집요강에 적힌 산식입니다. T사관 계산기가 어디까지 따르는지는 위 표에 적었습니다."
      >
        {SCHOOL_LIST.map((s) => (
          <div key={s.slug} className="flex flex-col gap-3">
            <SubHeading>
              {s.icon} {s.name}
            </SubHeading>
            <Bullets items={s.exam.scoring} />
          </div>
        ))}
      </Section>
      <Section title="환산점수 계산기 사용 순서">
        <Bullets
          marker="→"
          items={[
            "지망 학교를 고릅니다. 육사는 50점 만점의 반영 기본점수로, 나머지 학교는 표준점수 합으로 보여 줍니다.",
            "인문·자연 계열과 성별 모집단위를 고릅니다. 배수가 모집단위별로 달라집니다.",
            "국어·영어·수학 가채점 원점수를 입력합니다. 수학은 공통과목과 선택과목을 나눠 넣습니다.",
            "환산점수와 같은 모집단위 제출자 가운데 위치를 확인합니다. 제출이 늘면 평균과 표준편차가 달라져 같은 원점수라도 환산점수가 바뀔 수 있습니다.",
          ]}
        />
      </Section>
      <Section title="자주 묻는 질문">
        <FaqList items={ONECHA_FAQ} />
      </Section>
    </FeatureGuide>
  )
}
