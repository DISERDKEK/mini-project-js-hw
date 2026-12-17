const API_KEY = "45176679-75931c399e234e7e224ff299a";
const BASE_URL = "https://pixabay.com/api/";

const form = document.querySelector("#search-form");
const pictureContainer = document.querySelector(".gallery");

const PER_PAGE = 12;

let query = "";
let page = 1;
let isLoading = false;
let totalHits = 0;

const simpleLightboxGallery = new SimpleLightbox(".gallery a", {
  captionsData: "alt",
  captionDelay: 250,
});

const fetchImages = async () => {
  const resp = await axios.get(BASE_URL, {
    params: {
      q: query,
      page: page,
      per_page: PER_PAGE,
      orientation: "horizontal",
      image_type: "photo",
      key: API_KEY,
    },
  });
  return resp.data;
};

const createPictureMarkup = (pictures) => {
  const markup = pictures
    .map((img) => {
      return `<div class="photo-card">
        <a class="gallery-link" href="${img.largeImageURL}">
          <img src="${img.webformatURL}" alt="${img.tags}" class="gallery-image"/>
        </a>
        <div class="stats">
          <p class="stats-item">
            <i class="material-icons">thumb_up</i>
            ${img.likes}
          </p>
          <p class="stats-item">
            <i class="material-icons">visibility</i>
            ${img.views}
          </p>
          <p class="stats-item">
            <i class="material-icons">comment</i>
            ${img.comments}
          </p>
          <p class="stats-item">
            <i class="material-icons">cloud_download</i>
            ${img.downloads}
          </p>
        </div>
      </div>`;
    })
    .join("");

  pictureContainer.insertAdjacentHTML("beforeend", markup);
  simpleLightboxGallery.refresh();
};

const loadImages = async () => {
  if (isLoading) return;
  isLoading = true;

  try {
    const data = await fetchImages();
    totalHits = data.totalHits;

    if (data.hits.length === 0 && page === 1) {
      iziToast.warning({
        title: "Ой!",
        message: "За вашим запитом нічого не знайдено.",
        position: "topRight",
      });
      return;
    }

    createPictureMarkup(data.hits);

    if (page === 1) {
      iziToast.success({
        title: "Готово!",
        message: `Знайдено ${totalHits} зображень.`,
        position: "topRight",
      });
    }

    page += 1;
  } catch (error) {
    iziToast.error({
      title: "Помилка",
      message: "Не вдалося завантажити зображення. Перевірте API-ключ.",
      position: "topRight",
    });
    console.error(error);
  } finally {
    isLoading = false;
  }
};

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const newQuery = e.target.elements.query.value.trim();

  if (!newQuery) {
    iziToast.info({
      title: "Увага",
      message: "Введіть слово для пошуку!",
      position: "topRight",
    });
    return;
  }

  query = newQuery;
  page = 1;
  totalHits = 0;
  pictureContainer.innerHTML = "";

  loadImages();
});

window.addEventListener("scroll", () => {
  const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
  const loadedCount = pictureContainer.children.length;

  if (
    scrollTop + clientHeight >= scrollHeight - 200 &&
    !isLoading &&
    loadedCount < totalHits
  ) {
    loadImages();
  }
});
