// src/scripts/pages/app.js
import routes from '../routes/routes';
import { getActiveRoute } from '../routes/url-parser';
import LoginPage from './auth/login-page';

class App {
  #content = null;
  #drawerButton = null;
  #navigationDrawer = null;
  #navList = null;

  constructor({ navigationDrawer, drawerButton, content }) {
    this.#content = content;
    this.#drawerButton = drawerButton;
    this.#navigationDrawer = navigationDrawer;
    this.#navList = this.#navigationDrawer.querySelector('#nav-list');

    this._setupDrawer();
  }

  _setupDrawer() {
    this.#drawerButton.addEventListener('click', () => {
      this.#navigationDrawer.classList.toggle('open');
    });

    document.body.addEventListener('click', (event) => {
      if (!this.#navigationDrawer.contains(event.target) && !this.#drawerButton.contains(event.target)) {
        this.#navigationDrawer.classList.remove('open');
      }

      this.#navigationDrawer.querySelectorAll('a').forEach((link) => {
        if (link.contains(event.target)) {
          this.#navigationDrawer.classList.remove('open');
        }
      });
    });
  }
  
  _renderNavigation() {
      const loginResult = localStorage.getItem('loginResult');
      this.#navList.innerHTML = '';
      
      const homeLink = document.createElement('li');
      homeLink.innerHTML = `<a href="#/">Beranda</a>`;
      this.#navList.appendChild(homeLink);

      const aboutLink = document.createElement('li');
      aboutLink.innerHTML = `<a href="#/about">About</a>`;
      this.#navList.appendChild(aboutLink);

      if (loginResult) {
          const addStoryLink = document.createElement('li');
          addStoryLink.innerHTML = `<a href="#/add">Tambah Cerita</a>`;
          this.#navList.appendChild(addStoryLink);

          const logoutLink = document.createElement('li');
          logoutLink.innerHTML = `<a href="#" id="logout-link">Logout</a>`;
          this.#navList.appendChild(logoutLink);

          logoutLink.addEventListener('click', () => {
              localStorage.removeItem('loginResult');
              window.location.hash = '#/login';
          });
      } else {
          const loginLink = document.createElement('li');
          loginLink.innerHTML = `<a href="#/login">Login</a>`;
          this.#navList.appendChild(loginLink);
      }
  }

  async renderPage() {
    // Memanggil _renderNavigation di luar View Transition untuk menghindari flicker
    this._renderNavigation();
    
    const url = getActiveRoute();
    let page = routes[url];
    const loginResult = localStorage.getItem('loginResult');
    
    const authRequiredRoutes = ['/', '/add'];

    if (authRequiredRoutes.includes(url) && !loginResult) {
      page = new LoginPage();
    }
    
    // Terapkan View Transition API di sini
    if (!document.startViewTransition) {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
        return;
    }

    document.startViewTransition(async () => {
        this.#content.innerHTML = await page.render();
        await page.afterRender();
    });
  }
}

export default App;