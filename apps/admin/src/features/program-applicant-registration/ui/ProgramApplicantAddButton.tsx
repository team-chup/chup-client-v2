'use client';

import { useState } from 'react';

import {
  Button,
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  Dialog,
  DialogContent,
  DialogTitle,
} from '@chup/ui';
import { UserPlus } from 'lucide-react';

import { type StudentSearchResultType, useGetSearchStudents } from '@/entities/user';
import { getServerValidationError } from '@/shared/lib/getServerValidationError';
import { useDebounce } from '@/shared/lib/useDebounce';

import { usePostProgramApplicant } from '../model/usePostProgramApplicant';

interface ProgramApplicantAddButtonProps {
  programId: number;
  // 이미 신청 내역이 있는 학생은 서버가 다시 추가하지 않으므로 고를 수 없게 한다
  appliedUserIds: number[];
}

const ProgramApplicantAddButton = ({
  programId,
  appliedUserIds,
}: ProgramApplicantAddButtonProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState<boolean>(false);
  const [studentQuery, setStudentQuery] = useState<string>('');
  const [selectedStudent, setSelectedStudent] = useState<StudentSearchResultType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const debouncedStudentQuery = useDebounce(studentQuery, 300);
  const { data: students = [] } = useGetSearchStudents(debouncedStudentQuery);
  const { mutate: postApplicant, isPending } = usePostProgramApplicant();

  const handleOpenChange = (isOpen: boolean) => {
    setIsDialogOpen(isOpen);
    if (isOpen) return;
    setStudentQuery('');
    setSelectedStudent(null);
    setErrorMessage('');
  };

  const handleSubmit = () => {
    if (!selectedStudent) {
      setErrorMessage('추가할 학생을 선택해주세요.');
      return;
    }

    postApplicant(
      { programId, userId: selectedStudent.id },
      {
        onSuccess: () => handleOpenChange(false),
        onError: (error) =>
          setErrorMessage(getServerValidationError(error).message ?? '학생 추가에 실패했습니다.'),
      },
    );
  };

  return (
    <>
      <Button variant="outline" onClick={() => handleOpenChange(true)}>
        <UserPlus />
        학생 직접 추가
      </Button>
      <Dialog open={isDialogOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="bg-card top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border p-6 shadow-xl">
          <DialogTitle className="text-lg font-semibold">학생 직접 추가</DialogTitle>
          <p className="text-muted-foreground mt-2 text-sm">
            추가한 학생은 선발 방식과 관계없이 바로 확정돼요.
          </p>
          <div className="mt-4">
            <Combobox
              items={students}
              inputValue={studentQuery}
              onInputValueChange={setStudentQuery}
              value={selectedStudent}
              onValueChange={(student: StudentSearchResultType | null) => {
                setSelectedStudent(student);
                setErrorMessage('');
              }}
              itemToStringLabel={(student: StudentSearchResultType) =>
                `${student.name} (${student.studentId})`
              }
              isItemEqualToValue={(a: StudentSearchResultType, b: StudentSearchResultType) =>
                a.id === b.id
              }
              filter={null}
            >
              <ComboboxInput
                className="w-full"
                placeholder="학생 이름으로 검색"
                aria-label="추가할 학생 검색"
                aria-invalid={!!errorMessage}
              />
              <ComboboxContent>
                <ComboboxEmpty>
                  {debouncedStudentQuery.trim() ? '검색 결과가 없습니다' : '학생 이름을 입력하세요'}
                </ComboboxEmpty>
                <ComboboxList>
                  {(student: StudentSearchResultType) => {
                    const isApplied = appliedUserIds.includes(student.id);

                    return (
                      <ComboboxItem key={student.id} value={student} disabled={isApplied}>
                        {student.name} ({student.studentId}){isApplied && ' · 이미 신청함'}
                      </ComboboxItem>
                    );
                  }}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
            {errorMessage && <p className="text-destructive mt-1 text-sm">{errorMessage}</p>}
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => handleOpenChange(false)}>
              닫기
            </Button>
            <Button disabled={isPending} onClick={handleSubmit}>
              추가
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ProgramApplicantAddButton;
