type SearchFormProps = {
  defaultValue?: string;
};

export function SearchForm({ defaultValue = "" }: SearchFormProps) {
  return (
    <form action="/buscar" method="get" className="form search-form">
      <label htmlFor="q">Buscar jugador</label>
      <div className="input-row">
        <span aria-hidden="true">@</span>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={defaultValue}
          placeholder="nombre#FUTB"
          autoComplete="off"
        />
      </div>
      <p className="hint">
        Podés buscar solo por nombre o por <strong>nombre#hashtag</strong>.
      </p>
      <button className="button primary" type="submit">
        Buscar
      </button>
    </form>
  );
}
