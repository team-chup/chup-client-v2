'use client';

import { useState } from 'react';

import Link from 'next/link';

import { Button, Card, CardContent, cn, Input } from '@chup/ui';
import { CalendarClock, CircleAlert, Inbox, Loader2, Pencil, Plus, Search } from 'lucide-react';

import {
  COMPANY_CATEGORIES,
  COMPANY_CATEGORY_META,
  CompanyCategoryBadge,
  type CompanyCategoryType,
  formatMouEndDate,
  getMouExpiry,
  MOU_EXPIRY_WARNING_DAYS,
  MouExpiryBadge,
  useGetAdminCompanies,
} from '@/entities/company';
import { CompanyDeleteButton } from '@/features/company-delete';

import { filterCompanies } from '../model/filters';

const TABLE_COLUMN_COUNT = 5;

const CompaniesView = () => {
  const [keyword, setKeyword] = useState<string>('');
  const [type, setType] = useState<CompanyCategoryType | undefined>(undefined);
  const { data: companies, isError, isPending } = useGetAdminCompanies();
  // 유형 칩의 개수는 검색어만 반영해 다른 유형을 골랐을 때의 결과를 미리 보여준다
  const searchedCompanies = filterCompanies(companies ?? [], { keyword });
  const filteredCompanies = filterCompanies(searchedCompanies, { keyword: '', type });
  const expiringCompanies = (companies ?? [])
    .map((company) => ({ company, expiry: getMouExpiry(company.mouEndDate) }))
    .filter(({ expiry }) => expiry && expiry.status !== 'ACTIVE')
    .sort((a, b) => (a.expiry?.daysLeft ?? 0) - (b.expiry?.daysLeft ?? 0));

  const countByType = (category?: CompanyCategoryType) =>
    category
      ? searchedCompanies.filter((company) => company.type === category).length
      : searchedCompanies.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-primary text-sm font-semibold">기업 관리</p>
          <h1 className="mt-1 text-3xl font-bold">채용 기업과 MOU 협약을 관리하세요</h1>
          <p className="text-muted-foreground mt-2">
            등록된 기업의 유형과 공고 수, MOU 만료일을 한눈에 확인할 수 있어요.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/companies/new" />}>
          <Plus />새 기업 등록
        </Button>
      </div>
      {expiringCompanies.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5 py-4">
          <CardContent className="flex flex-col gap-3 px-4 sm:px-5">
            <div className="flex items-center gap-2">
              <CalendarClock className="text-destructive size-4" />
              <p className="font-semibold">MOU 만료가 가까운 기업 {expiringCompanies.length}곳</p>
            </div>
            <p className="text-muted-foreground text-sm">
              만료일이 {MOU_EXPIRY_WARNING_DAYS}일 이내이거나 이미 지난 협약이에요. 갱신 여부를
              확인해주세요.
            </p>
            <ul className="flex flex-wrap gap-2">
              {expiringCompanies.map(({ company, expiry }) => (
                <li
                  key={company.id}
                  className="bg-card flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
                >
                  <span className="font-medium">{company.name}</span>
                  {expiry && <MouExpiryBadge expiry={expiry} />}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
      <Card className="p-0">
        <CardContent className="p-0">
          <div className="flex items-center gap-3 border-b p-4">
            <Search className="text-muted-foreground size-4" />
            <Input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
              placeholder="기업명으로 검색"
              aria-label="기업명 검색"
            />
          </div>
          <div className="flex flex-wrap gap-2 border-b p-4" aria-label="기업 유형 필터">
            {[undefined, ...COMPANY_CATEGORIES].map((category) => (
              <Button
                key={category ?? 'ALL'}
                size="sm"
                variant={type === category ? 'default' : 'outline'}
                aria-pressed={type === category}
                onClick={() => setType(category)}
              >
                {category ? COMPANY_CATEGORY_META[category].label : '전체'}
                <span
                  className={cn(
                    'text-xs tabular-nums',
                    type === category ? 'text-primary-foreground/80' : 'text-muted-foreground',
                  )}
                >
                  {countByType(category)}
                </span>
              </Button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-160 text-sm">
              <thead className="bg-secondary/60 text-muted-foreground text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">기업명</th>
                  <th className="px-5 py-3 font-medium">유형</th>
                  <th className="px-5 py-3 font-medium">공고 수</th>
                  <th className="px-5 py-3 font-medium">MOU 만료일</th>
                  <th className="px-5 py-3">
                    <span className="sr-only">관리</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {isPending && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Loader2 className="mr-2 inline size-4 animate-spin" />
                      기업 목록을 불러오는 중이에요.
                    </td>
                  </tr>
                )}
                {isError && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <CircleAlert className="mr-2 inline size-4" />
                      기업 목록을 불러오지 못했어요. 잠시 후 다시 시도해주세요.
                    </td>
                  </tr>
                )}
                {!isPending && !isError && filteredCompanies.length === 0 && (
                  <tr>
                    <td
                      colSpan={TABLE_COLUMN_COUNT}
                      className="text-muted-foreground px-5 py-10 text-center"
                    >
                      <Inbox className="mr-2 inline size-4" />
                      {keyword.trim() || type
                        ? '조건에 맞는 기업이 없어요.'
                        : '등록된 기업이 없어요.'}
                    </td>
                  </tr>
                )}
                {filteredCompanies.map((company) => {
                  const expiry = getMouExpiry(company.mouEndDate);

                  return (
                    <tr
                      key={company.id}
                      className={cn(
                        'border-t',
                        expiry && expiry.status !== 'ACTIVE' && 'bg-destructive/5',
                      )}
                    >
                      <td className="px-5 py-4 font-semibold">{company.name}</td>
                      <td className="px-5 py-4">
                        <CompanyCategoryBadge type={company.type} />
                      </td>
                      <td className="px-5 py-4 tabular-nums">{company.jobPostingCount}개</td>
                      <td className="px-5 py-4">
                        {company.mouEndDate ? (
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums">
                              {formatMouEndDate(company.mouEndDate)}
                            </span>
                            {expiry && <MouExpiryBadge expiry={expiry} />}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`${company.name} 수정`}
                            nativeButton={false}
                            render={<Link href={`/companies/${company.id}/edit`} />}
                          >
                            <Pencil />
                          </Button>
                          <CompanyDeleteButton company={company} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CompaniesView;
