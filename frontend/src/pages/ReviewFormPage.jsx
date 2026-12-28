import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';
import { createReview, fetchReview, updateReview } from '../api/reviewApi';
import BookCover from '../components/BookCover';
import { useAuthStore } from '../store/authStore';
import { fetchCategories } from '../api/categoryApi';
import BookSearch from '../components/BookSearch';

const EMPTY_FORM = {
    categoryId: null,
    reviewTitle: '',
    bookTitle: '',
    author: '',
    rating: 0,
    readDate: '',
    content: '',
};

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB (백엔드 설정과 같게)

function ReviewFormPage() {
    const navigate = useNavigate();
    const { reviewId } = useParams();
    const isEdit = Boolean(reviewId); // 주소에 글 번호가 있으면 수정
    const user = useAuthStore((s) => s.user);
    const [ready, setReady] = useState(!isEdit);    // 수정이면 기존 글을 불러온 뒤에 true
    const [oldCover, setOldCover] = useState(null); // 원래 있던 사진 경로

    const [categories, setCategories] = useState([]);
    const [form, setForm] = useState(EMPTY_FORM);
    const [loadError, setLoadError] = useState('');
    const [file, setFile] = useState(null);           // 새로 고른 사진
    const [previewUrl, setPreviewUrl] = useState(''); // 새 사진 미리보기 주소
    const [errors, setErrors] = useState({});         // 칸별 에러 메시지
    const [submitError, setSubmitError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchCategories()
            .then(setCategories)
            .catch((e) => setLoadError(e.message));
    }, []);
    // 수정이면 기존 글을 불러와서 칸 채우기
    useEffect(() => {
        if (!reviewId) return undefined;
        let ignore = false;
        fetchReview(reviewId)
            .then((data) => {
                if (ignore) return;
                if (data.writer.memberId !== user.memberId) {
                    setLoadError('본인이 작성한 리뷰만 수정할 수 있습니다.');
                    return;
                }
                setForm({
                    categoryId: data.category.categoryId,
                    reviewTitle: data.reviewTitle,
                    bookTitle: data.bookTitle,
                    author: data.author,
                    rating: data.rating,
                    readDate: data.readDate ?? '',
                    content: data.content,
                });
                setOldCover(data.coverImage);
                setReady(true);
            })
            .catch((e) => {
                if (!ignore) setLoadError(e.message);
            });
        return () => {
            ignore = true;
        };
    }, [reviewId, user.memberId]);

    // 미리보기 주소는 다 쓰면 지워야 메모리에 안 쌓임
    useEffect(() => () => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
    }, [previewUrl]);

    const changeField = (name, value) => {
        setForm((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
        setSubmitError('');
    };

        const handleChange = (e) => changeField(e.target.name, e.target.value);

    // 검색에서 고른 책으로 제목과 저자 채우기 (DB 길이 제한에 맞춰 자름)
    const handleBookSelect = (book) => {
        changeField('bookTitle', book.title.slice(0, 200));
        changeField('author', book.author.slice(0, 100));
    };

    // 고른 카테고리가 속한 대분류
    const parent = categories.find(
        (c) => c.categoryId === form.categoryId
            || c.children.some((sub) => sub.categoryId === form.categoryId),
    );

    const clearFile = () => {
        setFile(null);
        setPreviewUrl('');
    };

    const handleFile = (e) => {
        const picked = e.target.files[0];
        e.target.value = ''; // 같은 파일을 다시 골라도 동작하게
        if (!picked) return;

        if (!/\.(jpe?g|png|webp)$/i.test(picked.name)) {
            setErrors((prev) => ({ ...prev, coverImage: 'jpg, png, webp 파일만 올릴 수 있습니다.' }));
            return;
        }
        if (picked.size > MAX_FILE_SIZE) {
            setErrors((prev) => ({ ...prev, coverImage: '사진은 5MB 이하만 올릴 수 있습니다.' }));
            return;
        }
        setErrors((prev) => ({ ...prev, coverImage: '' }));
        setFile(picked);
        setPreviewUrl(URL.createObjectURL(picked));
    };

    const validate = () => {
        const next = {};
        if (!form.bookTitle.trim()) next.bookTitle = '책 제목을 입력해주세요.';
        if (!form.author.trim()) next.author = '저자를 입력해주세요.';
        if (!form.categoryId) next.categoryId = '카테고리를 선택해주세요.';
        if (!form.rating) next.rating = '별점을 선택해주세요.';
        if (form.readDate && form.readDate > today()) next.readDate = '오늘 이후 날짜는 고를 수 없습니다.';
        if (!form.content.trim()) next.content = '내용을 입력해주세요.';
        return next;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        const found = validate();
        setErrors(found);
        setSubmitError('');
        if (Object.keys(found).length > 0) {
            setSubmitError('입력하지 않았거나 잘못된 칸이 있습니다.');
            return;
        }

        const review = { ...form, readDate: form.readDate || null };
        setSubmitting(true); // 두 번 눌러서 글이 두 개 생기는 것 방지
        try {
            if (isEdit) {
                await updateReview(reviewId, review, file);
                navigate(`/reviews/${reviewId}`, { replace: true });
            } else {
                const created = await createReview(review, file);
                navigate(`/reviews/${created.reviewId}`, { replace: true });
            }
        } catch (err) {
            setSubmitError(err.message);
            setSubmitting(false);
        }
    };
    
    if (loadError) return <Page><Message role="alert">{loadError}</Message></Page>;
    if (!ready) return <Page><Message>불러오는 중...</Message></Page>;

    return (
        <Page>
                        <PageTitle>{isEdit ? '리뷰 수정하기' : '리뷰 작성하기'}</PageTitle>
            <BookSearch onSelect={handleBookSelect} />

            <Form onSubmit={handleSubmit} noValidate>
                <CoverArea>
                    <BookCover
                        src={previewUrl || oldCover}
                        title={form.bookTitle || '표지 미리보기'}
                        height={320}
                    />
                    <FileLabel>
                        {previewUrl || oldCover ? '사진 바꾸기' : '표지 사진 고르기'}
                        <input type="file" accept=".jpg,.jpeg,.png,.webp" onChange={handleFile} />
                    </FileLabel>
                    {file && <TextButton type="button" onClick={clearFile}>고른 사진 취소</TextButton>}
                    <Hint>선택 사항이에요. jpg, png, webp / 5MB 이하</Hint>
                    {errors.coverImage && <FieldError role="alert">{errors.coverImage}</FieldError>}
                </CoverArea>

                <Fields>
                    <Row>
                        <Field>
                            <Label htmlFor="bookTitle">책 제목 *</Label>
                            <Input id="bookTitle" name="bookTitle" value={form.bookTitle} onChange={handleChange} maxLength={200} />
                            {errors.bookTitle && <FieldError role="alert">{errors.bookTitle}</FieldError>}
                        </Field>
                        <Field>
                            <Label htmlFor="author">저자 *</Label>
                            <Input id="author" name="author" value={form.author} onChange={handleChange} maxLength={100} />
                            {errors.author && <FieldError role="alert">{errors.author}</FieldError>}
                        </Field>
                    </Row>

                    <Row>
                        <Field>
                            <Label htmlFor="parentCategory">카테고리 *</Label>
                            <Select
                                id="parentCategory"
                                value={parent?.categoryId ?? ''}
                                onChange={(e) => changeField('categoryId', Number(e.target.value) || null)}
                            >
                                <option value="">선택해주세요</option>
                                {categories.map((c) => (
                                    <option key={c.categoryId} value={c.categoryId}>{c.name}</option>
                                ))}
                            </Select>
                            {errors.categoryId && <FieldError role="alert">{errors.categoryId}</FieldError>}
                        </Field>
                        {parent && parent.children.length > 0 && (
                            <Field>
                                <Label htmlFor="subCategory">세부 장르</Label>
                                <Select
                                    id="subCategory"
                                    value={form.categoryId === parent.categoryId ? '' : form.categoryId}
                                    onChange={(e) => changeField('categoryId', Number(e.target.value) || parent.categoryId)}
                                >
                                    <option value="">선택 안 함</option>
                                    {parent.children.map((sub) => (
                                        <option key={sub.categoryId} value={sub.categoryId}>{sub.name}</option>
                                    ))}
                                </Select>
                            </Field>
                        )}
                    </Row>

                    <Row>
                        <Field>
                            <Label as="span">별점 *</Label>
                            <div role="group" aria-label="별점">
                                {[1, 2, 3, 4, 5].map((n) => (
                                    <StarButton
                                        key={n}
                                        type="button"
                                        $on={n <= form.rating}
                                        aria-label={`${n}점`}
                                        aria-pressed={n === form.rating}
                                        onClick={() => changeField('rating', n)}
                                    >
                                        ★
                                    </StarButton>
                                ))}
                            </div>
                            {errors.rating && <FieldError role="alert">{errors.rating}</FieldError>}
                        </Field>
                        <Field>
                            <Label htmlFor="readDate">읽은 날짜</Label>
                            <Input id="readDate" name="readDate" type="date" max={today()} value={form.readDate} onChange={handleChange} />
                            {errors.readDate && <FieldError role="alert">{errors.readDate}</FieldError>}
                        </Field>
                    </Row>

                    <Field>
                        <Label htmlFor="reviewTitle">리뷰 제목</Label>
                        <Input
                            id="reviewTitle"
                            name="reviewTitle"
                            value={form.reviewTitle}
                            onChange={handleChange}
                            maxLength={200}
                            placeholder="비워두면 책 제목으로 저장돼요"
                        />
                    </Field>

                    <Field>
                        <Label htmlFor="content">리뷰 내용 *</Label>
                        <Textarea id="content" name="content" value={form.content} onChange={handleChange} placeholder="책을 읽고 느낀 점을 적어보세요" />
                        {errors.content && <FieldError role="alert">{errors.content}</FieldError>}
                    </Field>

                    {submitError && <SubmitError role="alert">{submitError}</SubmitError>}

                    <Buttons>
                        <CancelButton type="button" onClick={() => navigate(isEdit ? `/reviews/${reviewId}` : '/')}>
                            취소
                        </CancelButton>
                        <SubmitButton type="submit" disabled={submitting}>
                            {submitting ? '저장 중...' : isEdit ? '수정하기' : '등록하기'}
                        </SubmitButton>
                    </Buttons>
                </Fields>
            </Form>
        </Page>
    );
}

// 오늘 날짜를 2026-12-23 모양으로
function today() {
    return new Date().toLocaleDateString('sv-SE');
}

const Page = styled.div`
  max-width: 1120px;
  margin: 0 auto;
  padding: 32px 24px;
`;

const PageTitle = styled.h1`
  margin-bottom: 20px;
  font-size: 28px;
`;

const Form = styled.form`
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  align-items: start;
  gap: 32px;
  padding: 28px;
  background: var(--card);
  border: 1px solid var(--line);
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(49, 38, 29, 0.06);
  @media (max-width: 800px) { grid-template-columns: minmax(0, 1fr); }
`;

const CoverArea = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

/* 파일 입력칸은 안 보이게 숨기고, 라벨을 버튼처럼 꾸밈 */
const FileLabel = styled.label`
  position: relative;
  padding: 11px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: 14px;
  text-align: center;
  cursor: pointer;
  &:hover, &:focus-within { border-color: var(--accent); }
  input {
    position: absolute;
    width: 1px;
    height: 1px;
    opacity: 0;
  }
`;

const TextButton = styled.button`
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 13px;
  text-decoration: underline;
`;

const Hint = styled.p`
  margin: 0;
  font-size: 12px;
  text-align: center;
  color: var(--muted);
`;

const Fields = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  gap: 18px;
  @media (max-width: 500px) { grid-template-columns: minmax(0, 1fr); }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 700;
`;

const Input = styled.input`
  width: 100%;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
  font: inherit;
  font-size: 14px;
  &:focus { outline: none; border-color: var(--accent); }
`;

const Select = styled(Input).attrs({ as: 'select' })``;

const Textarea = styled(Input).attrs({ as: 'textarea' })`
  height: auto;
  min-height: 220px;
  padding: 12px;
  line-height: 1.7;
  resize: vertical;
`;

const StarButton = styled.button`
  padding: 0 3px;
  border: 0;
  background: none;
  color: ${(p) => (p.$on ? '#C9822E' : '#DDD8D0')};
  font-size: 30px;
  line-height: 44px;
`;

const FieldError = styled.span`
  font-size: 12px;
  color: #A8321E;
`;

const SubmitError = styled.div`
  padding: 10px 12px;
  border-radius: 8px;
  background: #FBEDE8;
  color: #A8321E;
  font-size: 13px;
`;

const Buttons = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 8px;
`;

const CancelButton = styled.button`
  height: 44px;
  padding: 0 20px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--card);
  color: var(--text);
`;

const SubmitButton = styled.button`
  height: 44px;
  padding: 0 24px;
  border: 0;
  border-radius: 10px;
  background: var(--accent);
  color: #fff;
  font-weight: 700;
  &:disabled { opacity: 0.6; cursor: default; }
`;

const Message = styled.p`
  padding: 60px 0;
  text-align: center;
  color: var(--muted);
`;

export default ReviewFormPage;