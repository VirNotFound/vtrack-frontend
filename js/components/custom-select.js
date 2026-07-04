// components/custom-select.js

class CustomSelect {

    constructor(selector) {

        this.root =
            document.querySelector(selector);

        if (!this.root) {
            throw new Error(`CustomSelect not found: ${selector}`);
        }

        this.trigger =
            this.root.querySelector(".custom-select-trigger");

        this.valueElement =
            this.root.querySelector(".custom-select-value");

        this.menu =
            this.root.querySelector(".custom-select-menu");

        this.options =
            [...this.root.querySelectorAll(".custom-select-option")];

        const selected =
            this.root.querySelector(
                ".custom-select-option.selected"
            );

        if (selected) {

            this.selectOption(selected);

        }
        else if (this.options.length) {

            this.selectOption(this.options[0]);

        }

        this.onChange = null;

        this.initialize();
    }

    initialize() {

        this.trigger.addEventListener(
            "click",
            e => {

                e.stopPropagation();

                document
                    .querySelectorAll(".custom-select.open")
                    .forEach(select => {

                        if (select !== this.root) {

                            select.classList.remove("open");

                        }

                    });

                this.root.classList.toggle("open");

            });

        this.options.forEach(option => {

            option.addEventListener(
                "click",
                () => {

                    this.selectOption(option);

                });

        });

    }

    selectOption(option) {

        this.options.forEach(opt => {
            opt.classList.remove("selected");
        });

        option.classList.add("selected");

        this.value = option.dataset.value;

        this.valueElement.textContent =
            option.textContent.trim();

        this.root.classList.remove("open");

        if (this.onChange) {
            this.onChange(this.value);
        }
    }

    getValue() {

        return this.value;

    }

    setValue(value) {

        const option =
            this.options.find(o =>
                o.dataset.value === value);

        if (!option)
            return;

        this.selectOption(option);

    }

}

document.addEventListener(
    "click",
    () => {

        document
            .querySelectorAll(".custom-select")
            .forEach(select =>
                select.classList.remove("open"));

    });