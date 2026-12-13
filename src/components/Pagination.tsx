import { FC, FormEvent, useState } from 'react'
import { Form, Pagination as BootstrapPagination } from 'react-bootstrap'

interface Props {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

// Сколько соседних страниц показывать слева и справа от текущей
const SIBLINGS = 2

// Номера страниц вокруг текущей + первая и последняя, пропуски заменяются на «…».
// При 100 000 городов страниц ~8 000, поэтому все номера сразу не выводим.
const pageNumbers = (current: number, total: number): (number | 'gap')[] => {
  const from = Math.max(2, current - SIBLINGS)
  const to = Math.min(total - 1, current + SIBLINGS)
  const pages: (number | 'gap')[] = [1]
  if (from > 2) pages.push('gap')
  for (let page = from; page <= to; page++) pages.push(page)
  if (to < total - 1) pages.push('gap')
  if (total > 1) pages.push(total)
  return pages
}

export const Pagination: FC<Props> = ({ currentPage, totalPages, onPageChange }) => {
  const [jumpTo, setJumpTo] = useState('')

  if (totalPages <= 1) return null

  const goTo = (page: number) => {
    const safe = Math.min(Math.max(page, 1), totalPages)
    if (safe !== currentPage) onPageChange(safe)
  }

  const handleJump = (event: FormEvent) => {
    event.preventDefault()
    const page = Number(jumpTo)
    if (Number.isInteger(page) && page > 0) goTo(page)
    setJumpTo('')
  }

  const isFirst = currentPage === 1
  const isLast = currentPage === totalPages

  return (
    <div className="pagination-bar">
      <BootstrapPagination className="mb-0">
        <BootstrapPagination.First onClick={() => goTo(1)} disabled={isFirst} />
        <BootstrapPagination.Prev onClick={() => goTo(currentPage - 1)} disabled={isFirst} />
        {pageNumbers(currentPage, totalPages).map((page, index) =>
          page === 'gap' ? (
            <BootstrapPagination.Ellipsis key={`gap-${index}`} disabled />
          ) : (
            <BootstrapPagination.Item key={page} active={page === currentPage} onClick={() => goTo(page)}>
              {page}
            </BootstrapPagination.Item>
          ),
        )}
        <BootstrapPagination.Next onClick={() => goTo(currentPage + 1)} disabled={isLast} />
        <BootstrapPagination.Last onClick={() => goTo(totalPages)} disabled={isLast} />
      </BootstrapPagination>

      {/* Переход на любую страницу: удобно показать, что дальние страницы тоже грузятся с бэкенда */}
      <Form className="pagination-jump" onSubmit={handleJump}>
        <Form.Control
          size="sm"
          type="number"
          min={1}
          max={totalPages}
          placeholder={`1–${totalPages}`}
          value={jumpTo}
          onChange={(event) => setJumpTo(event.target.value)}
        />
        <button type="submit" className="pagination-jump-btn">
          Перейти
        </button>
      </Form>
    </div>
  )
}
