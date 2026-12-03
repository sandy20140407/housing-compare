import { useState } from 'react';
import { type Inputs } from '../lib/calc';
import { pureHousingCost } from '../lib/pureHousingCost';
import { money } from '../lib/format';
import { NumberField, Row, Section } from './controls';

export function PureHousingCost({ inputs }: { inputs: Inputs }) {
  const [growth, setGrowth] = useState(0);
  const [renovation, setRenovation] = useState(0);
  const [repair, setRepair] = useState(0);
  const c = pureHousingCost(inputs, growth, renovation, repair);
  if (inputs.isNewLaunch || inputs.rentOutYears > 0) return (
    <Section title="纯居住成本对比（不计投资收益）">
      <p className="text-sm text-ink-2">此模块仅适用于二手 / 现房、买入后直接自住。请在左侧切换房产类型并将先出租年数设为 0。</p>
    </Section>
  );
  return (
    <Section title={`${c.years} 年纯居住成本对比（不计投资收益）`}>
      <p className="mb-4 text-sm text-ink-3">沿用左侧房价、身份、贷款、AV、租金及比较年限。现金与 CPF 支出合并统计；不计任何投资或 CPF 利息。</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <NumberField label="房价实际年涨幅（含地契衰减）" unit="%" value={growth} onChange={setGrowth} min={-10} max={10} step={0.5} noSlider />
        <NumberField label="一次性装修及其他购房杂费" value={renovation} onChange={setRenovation} min={0} max={500000} step={1000} noSlider />
        <NumberField label="首年月维修储备" value={repair} onChange={setRepair} min={0} max={5000} step={50} noSlider />
      </div>
      <div className="my-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-buy-soft p-4"><div className="text-sm text-buy">买房净成本（期末卖出）</div><div className="text-2xl font-semibold tabular-nums">{money(c.netCost)}</div><div className="text-sm">月均 {money(c.netCost / c.months)}</div></div>
        <div className="rounded-lg bg-rent-soft p-4"><div className="text-sm text-rent">租房累计成本</div><div className="text-2xl font-semibold tabular-nums">{money(c.rent)}</div><div className="text-sm">月均 {money(c.rent / c.months)}</div></div>
      </div>
      <Row strong label={c.savings >= 0 ? '买房节省' : '租房节省'} value={money(Math.abs(c.savings))} />
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div>
          <h3 className="mb-2 text-sm font-semibold">累计支付（现金 + CPF）</h3>
          <Row label="首付" value={money(c.down)} />
          <Row label="BSD + ABSD" value={money(c.buyerTax)} />
          <Row label="买房律师费及装修杂费" value={money(inputs.buyLegalFee + renovation)} />
          <Row label="已还贷款本金" value={money(c.principal)} />
          <Row label="已付贷款利息" value={money(c.interest)} />
          <Row label="房产税" value={money(c.tax)} />
          <Row label="管理费" value={money(c.maintenance)} />
          <Row label="保险" value={money(c.insurance)} />
          <Row label="维修储备（假设全部花掉）" value={money(c.repair)} />
          <Row strong label="买房累计支付" value={money(c.outflow)} />
          <Row strong label="租房累计支付" value={money(c.rent)} />
        </div>
        <div>
          <h3 className="mb-2 text-sm font-semibold">实际消耗与剩余资产</h3>
          <Row label="首年月供" value={money(c.installment)} />
          <Row label="首年月持有成本" value={money(c.ownerTax + inputs.maintenanceMonthly + inputs.insuranceMonthly + repair)} />
          <Row label="不含房价涨跌及卖房费用的消耗" value={money(c.unrecoverable)} />
          <Row label="期末房产市值" value={money(c.saleValue)} />
          <Row label="剩余贷款" value={money(c.balance)} />
          <Row strong label="未卖出房产净值" value={money(c.equity)} />
          <Row label="卖房费用（含 SSD，如适用）" value={money(c.sellingCosts)} />
          <Row label="卖房净回款（含退回 CPF 部分）" value={money(c.netSale)} />
          <Row strong label="买房净消耗 = 累计支付 − 净回款" value={money(c.netCost)} />
        </div>
      </div>
      <p className="mt-4 text-xs text-ink-3">名义金额，不折现；首付及偿还本金不是消费。房价涨幅默认 0%，不再另扣地契衰减。贷款利率固定；不含租房印花税、搬家费、可退押金及未填的额外费用。维修储备按实际支出处理。此模块独立于原投资净资产模型；本模块三个额外参数不写入分享链接。</p>
    </Section>
  );
}
