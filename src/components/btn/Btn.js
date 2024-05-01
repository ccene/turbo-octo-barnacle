import './btn.css';
  export const createButton = ({
                                   label,
                                   variant,
                                   version,
                                   onClick,
                                   project,
                               }) => {
      const btn = document.createElement('button');
      btn.innerText = label;

      const handleClick = () => {
          btn.innerText = 'Please Wait...';
          if (typeof onClick === 'function') {
              onClick();
          }
      }

      btn.addEventListener('click', handleClick);

      btn.classList.add('btn', `btn--${variant}`, `${version}`);

      switch (project) {
          case 'DIG-1':
              btn.setAttribute('asp-for', 'ViewModel.DataEntryPoint')
              break;
          default:
              break;
      }

      return btn;
  };