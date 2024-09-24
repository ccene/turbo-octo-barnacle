import './input.css';

export const createInput = ({
                                variant,
                                version,
                                placeholder,
                                id,
                                type,
                                onClick,
                                project,
                             }) => {
    const inp = document.createElement('input');
    inp.type = type;
    inp.name = name;
    inp.id = id;
    inp.placeholder = placeholder;

    inp.addEventListener('click', onClick);

    inp.classList.add('inp', `inp--${type}`, `inp--${variant}`, `${version}`);
    switch (project) {
        case 'DIG-1':
            inp.setAttribute('asp-for','ViewModel.Potato');
            break;
        default:
            break;
    }


    return inp;
};
