# Product Inventory UI - Bug Fixes and Improvements

## Overview
This was a UI improvement challenge for the product inventory UI. There were UI issues as well as UX issues as well. As a part of challenge, I listed down the issues and resolved them on a prority basis. Also, I ran the changes through few tests and all of them passed. There might be some confusion about how much should I have updated the codebase, but I managed to do things that were mentioned on the documentation.

## Issues fixed
1. UI issues
- Readability in filter inputs, by changing the color of input text
- Readability in product cards, by changing the color of category and stock values
- Readability in the product adding form, by changing the color fo the input text

2. Reset button logic fixed
- The button did not clear all the input fields, thus was adjusted.

3. Discounted price logic
- The API did not have discounted price, and on the product card, the discount was calculated using random function, causing random product to have discounts on it. This associated with visibility of the 'Sale' badge and the color of the actual price of the product. Thus this was removed from the codebase.

4. Edge cases handling
- The price and stock quantity need some handling because the logic were too straight forward. Few edge cases were added to handle the possible values like null or undefined or NaN. This will prevent unnecessary errors in the UI incase of unformatted data.

5. Acessibility issue fixed
- Added roles and aria labels on necessary elements for the screen readers to be able to read.

6. Product filter rework and debounce logic added
- An edge case where the maximum price could be smaller than the minimum price, it was handled for smooth user experience by showing an error message on the exisiting block.
- Likewise debouncing of 500ms was added, so that whenever the user changes the filter, especially hitting the keystore on the price fields, it takes some to hit the API, helping in performance optimization.

7. Added links in the navbar
- There were buttons present on the top right side of the navbar, which on click did nothing. There were routes present on the file, and on based on those, the element button on the navbar was changed to Link.

8. Tests
- The existing tests were passed, although few changes were made to the components.
- New test cases were added to check the functionality of the filter and product adding logic, and both of them passed.


## Issues noted
1. There might be need of reworking on few things for the mobile view like lentgh of the description or long name of the product.
2. Other action like editing and deleting product were missing, which might be crucial in the inventory management system.
3. The Add to Cart and Details button did nothing but consoled values.
4. Might need the feature of roles and permission like who can work on products and what to show on the dashboard.