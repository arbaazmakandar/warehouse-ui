import {
  expect,
  test,
  type Page,
} from "@playwright/test";

type Role = "ADMIN" | "AUDITOR" | "TECHNICIAN";

const getEnvironmentVariable = (
  name: string,
): string =>
  (
    globalThis as typeof globalThis & {
      process?: {
        env?: Record<string, string | undefined>;
      };
    }
  ).process?.env?.[name] ?? "";

const credentialsByRole: Record<
  Role,
  { username: string; password: string }
> = {
  ADMIN: {
    username: getEnvironmentVariable(
      "EVAL_ADMIN_USERNAME",
    ),
    password: getEnvironmentVariable(
      "EVAL_ADMIN_PASSWORD",
    ),
  },
  AUDITOR: {
    username: getEnvironmentVariable(
      "EVAL_AUDITOR_USERNAME",
    ),
    password: getEnvironmentVariable(
      "EVAL_AUDITOR_PASSWORD",
    ),
  },
  TECHNICIAN: {
    username: getEnvironmentVariable(
      "EVAL_TECHNICIAN_USERNAME",
    ),
    password: getEnvironmentVariable(
      "EVAL_TECHNICIAN_PASSWORD",
    ),
  },
};

const pagesByRole: Record<
  Role,
  {
    name: string;
    path: string;
    heading: string;
  }[]
> = {
  ADMIN: [
    {
      name: "Dashboard",
      path: "/dashboard",
      heading: "Dashboard",
    },
    {
      name: "Warehouse Locations",
      path: "/warehouse-locations",
      heading: "Warehouse Locations",
    },
    {
      name: "Pallet Inventory",
      path: "/pallet-inventory",
      heading: "Pallet Inventory & Operations",
    },
    {
      name: "Shuttle Monitoring",
      path: "/shuttle-monitoring",
      heading: "Shuttle Monitoring",
    },
    {
      name: "Warehouse History",
      path: "/warehouse-history",
      heading: "Warehouse History",
    },
    {
      name: "Users",
      path: "/users",
      heading: "User Management",
    },
  ],
  AUDITOR: [
    {
      name: "Dashboard",
      path: "/dashboard",
      heading: "Dashboard",
    },
    {
      name: "Warehouse Locations",
      path: "/warehouse-locations",
      heading: "Warehouse Locations",
    },
    {
      name: "Pallet Inventory",
      path: "/pallet-inventory",
      heading: "Pallet Inventory & Operations",
    },
    {
      name: "Shuttle Monitoring",
      path: "/shuttle-monitoring",
      heading: "Shuttle Monitoring",
    },
    {
      name: "Warehouse History",
      path: "/warehouse-history",
      heading: "Warehouse History",
    },
  ],
  TECHNICIAN: [
    {
      name: "Dashboard",
      path: "/dashboard",
      heading: "Dashboard",
    },
    {
      name: "Warehouse Locations",
      path: "/warehouse-locations",
      heading: "Warehouse Locations",
    },
    {
      name: "Pallet Inventory",
      path: "/pallet-inventory",
      heading: "Pallet Inventory & Operations",
    },
    {
      name: "Shuttle Monitoring",
      path: "/shuttle-monitoring",
      heading: "Shuttle Monitoring",
    },
  ],
};

function uniqueId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getCredentials(role: Role) {
  const credentials = credentialsByRole[role];

  expect(
    credentials.username,
    `EVAL_${role}_USERNAME must be provided`,
  ).toBeTruthy();
  expect(
    credentials.password,
    `EVAL_${role}_PASSWORD must be provided`,
  ).toBeTruthy();

  return credentials;
}

async function signIn(
  page: Page,
  username: string,
  password: string,
) {
  await page.goto("/login");
  await page
    .getByLabel("Username")
    .fill(username);
  await page
    .getByLabel("Password")
    .fill(password);
  await page
    .getByRole("button", { name: "Sign In" })
    .click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

async function signInAs(page: Page, role: Role) {
  const credentials = getCredentials(role);
  await signIn(
    page,
    credentials.username,
    credentials.password,
  );
}

async function openPalletInventory(
  page: Page,
  role: Role = "ADMIN",
  mockAvailableLocations = false,
) {
  await signInAs(page, role);
  if (mockAvailableLocations) {
    await page.route(
      "**/api/locations/",
      (route) =>
        route.fulfill({
          json: [
            {
              id: 2,
              code: "B1",
              row: 1,
              column: "B",
              location_type: "STORAGE",
              is_occupied: false,
            },
          ],
        }),
    );
  }
  await page.goto("/pallet-inventory");
  await expect(
    page.getByRole("heading", {
      name: "Pallet Inventory & Operations",
    }),
  ).toBeVisible();
}

test("admin can sign in and access the dashboard", async ({
  page,
}) => {
  const { username, password } =
    getCredentials("ADMIN");

  await signIn(page, username, password);
  await expect(
    page.getByRole("heading", {
      name: "Dashboard",
      exact: true,
    }),
  ).toBeVisible();

  const accessToken = await page.evaluate(() =>
    localStorage.getItem(
      "warehouse_access_token",
    ),
  );
  expect(accessToken).toBeTruthy();
});

test("invalid credentials show an error", async ({
  page,
}) => {
  await page.goto("/login");
  await page
    .getByLabel("Username")
    .fill("invalid-user");
  await page
    .getByLabel("Password")
    .fill("wrong-password");
  await page
    .getByRole("button", { name: "Sign In" })
    .click();

  await expect(
    page.getByText(
      "Invalid username or password.",
    ),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/login$/);
});

for (const role of [
  "ADMIN",
  "AUDITOR",
  "TECHNICIAN",
] as const) {
  test(`${role.toLowerCase()} can navigate to permitted pages`, async ({
    page,
  }) => {
    await signInAs(page, role);

    for (const route of pagesByRole[role]) {
      const link = page.getByRole("link", {
        name: route.name,
        exact: true,
      });
      await expect(link).toBeVisible();
      await link.click();
      await expect(page).toHaveURL(
        new RegExp(`${route.path}$`),
      );
      await expect(
        page.getByRole("heading", {
          name: route.heading,
          exact: true,
        }),
      ).toBeVisible();
    }

    if (role !== "ADMIN") {
      await expect(
        page.getByRole("link", {
          name: "Users",
          exact: true,
        }),
      ).toHaveCount(0);
    }
    if (role === "TECHNICIAN") {
      await expect(
        page.getByRole("link", {
          name: "Warehouse History",
          exact: true,
        }),
      ).toHaveCount(0);
    }
  });
}

test("auditor can view pallets but cannot load or unload them", async ({
  page,
}) => {
  await openPalletInventory(page, "AUDITOR");

  await expect(
    page.getByText(
      "Search and inspect warehouse pallet inventory.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Load New Pallet", {
      exact: true,
    }),
  ).toHaveCount(0);

  const loadedPalletRow = page
    .getByRole("row")
    .filter({ hasText: "In Warehouse" })
    .first();
  await expect(loadedPalletRow).toBeVisible();
  await loadedPalletRow.click();
  await expect(
    page.getByRole("button", {
      name: "Unload Pallet",
    }),
  ).toHaveCount(0);
});

test("auditor cannot access user management directly", async ({
  page,
}) => {
  await signInAs(page, "AUDITOR");
  await page.goto("/users");

  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(
    page.getByRole("heading", {
      name: "User Management",
    }),
  ).toHaveCount(0);
});

test("technician cannot access history or user management directly", async ({
  page,
}) => {
  await signInAs(page, "TECHNICIAN");

  for (const path of [
    "/warehouse-history",
    "/users",
  ]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(
      page.getByRole("heading", {
        name: /Warehouse History|User Management/,
      }),
    ).toHaveCount(0);
  }
});

test("technician can view pallet inventory", async ({
  page,
}) => {
  await openPalletInventory(page, "TECHNICIAN");
  await expect(
    page.getByText(
      "Search, inspect, load, and unload warehouse pallets.",
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Load New Pallet", {
      exact: true,
    }),
  ).toBeVisible();
});

async function openUserCreationForm(
  page: Page,
  username: string,
) {
  await page
    .getByRole("button", { name: "Add User" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Create User",
    }),
  ).toBeVisible();
  await page
    .getByLabel("Username")
    .fill(username);
  await page
    .getByLabel("Password")
    .fill(`Whse!Test-${uniqueId()}`);
}

async function deleteCreatedUser(
  page: Page,
  username: string,
) {
  const row = page
    .getByRole("row")
    .filter({ hasText: username });
  await row
    .getByRole("button", {
      name: "Delete",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Delete User?",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Delete User",
      exact: true,
    })
    .click();
  await expect(row).toHaveCount(0);
}

for (const role of [
  "ADMIN",
  "AUDITOR",
  "TECHNICIAN",
] as const) {
  test(`admin can create a ${role.toLowerCase()} user`, async ({
    page,
  }) => {
    await signInAs(page, "ADMIN");
    await page.goto("/users");
    await expect(
      page.getByRole("heading", {
        name: "User Management",
      }),
    ).toBeVisible();

    const username = `pw-${role.toLowerCase()}-${uniqueId()}`;
    await openUserCreationForm(page, username);
    await page
      .getByLabel("Role")
      .selectOption(role);
    await page
      .getByRole("button", {
        name: "Create User",
      })
      .click();

    const row = page
      .getByRole("row")
      .filter({ hasText: username });
    await expect(row).toContainText(role);
    await expect(
      page.getByText(
        "User created successfully.",
      ),
    ).toBeVisible();
    await deleteCreatedUser(page, username);
  });
}

for (const role of [
  "ADMIN",
  "AUDITOR",
  "TECHNICIAN",
] as const) {
  test(`admin can change another user's role to ${role.toLowerCase()}`, async ({
    page,
  }) => {
    await signInAs(page, "ADMIN");
    await page.goto("/users");
    await expect(
      page.getByRole("heading", {
        name: "User Management",
      }),
    ).toBeVisible();

    const username = `pw-role-${uniqueId()}`;
    await openUserCreationForm(page, username);
    await page
      .getByLabel("Role")
      .selectOption("TECHNICIAN");
    await page
      .getByRole("button", {
        name: "Create User",
      })
      .click();

    const row = page
      .getByRole("row")
      .filter({ hasText: username });
    await row
      .getByRole("button", { name: "Edit" })
      .click();
    await page
      .getByLabel("Role")
      .selectOption(role);
    await page
      .getByRole("button", {
        name: "Update User",
      })
      .click();

    await expect(row).toContainText(role);
    await expect(
      page.getByText(
        "User updated successfully.",
      ),
    ).toBeVisible();
    await deleteCreatedUser(page, username);
  });
}

test("admin can edit another user's name", async ({
  page,
}) => {
  await signInAs(page, "ADMIN");
  await page.goto("/users");
  await expect(
    page.getByRole("heading", {
      name: "User Management",
    }),
  ).toBeVisible();

  const originalUsername = `pw-admin-${uniqueId()}`;
  await openUserCreationForm(
    page,
    originalUsername,
  );
  await page
    .getByLabel("Role")
    .selectOption("ADMIN");
  await page
    .getByRole("button", { name: "Create User" })
    .click();

  const updatedUsername = `${originalUsername}-renamed`;
  const originalRow = page
    .getByRole("row")
    .filter({ hasText: originalUsername });
  await originalRow
    .getByRole("button", { name: "Edit" })
    .click();
  await page
    .getByLabel("Username")
    .fill(updatedUsername);
  await page
    .getByRole("button", { name: "Update User" })
    .click();

  await expect(
    page
      .getByRole("row")
      .filter({ hasText: originalUsername }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("row")
      .filter({ hasText: updatedUsername }),
  ).toContainText("ADMIN");
  await deleteCreatedUser(page, updatedUsername);
});



test("admin can change another user's password", async ({
  page,
  browser,
}) => {
  await signInAs(page, "ADMIN");
  await page.goto("/users");
  await expect(
    page.getByRole("heading", {
      name: "User Management",
    }),
  ).toBeVisible();

  const username = `pw-technician-${uniqueId()}`;
  const originalPassword = `Whse!Old-${uniqueId()}`;
  await page
    .getByRole("button", { name: "Add User" })
    .click();
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill(originalPassword);
  await page.getByLabel("Role").selectOption("TECHNICIAN");
  await page
    .getByRole("button", { name: "Create User" })
    .click();

  const newPassword = `Whse!New-${uniqueId()}`;
  const userRow = page
    .getByRole("row")
    .filter({ hasText: username });
  await userRow
    .getByRole("button", { name: "Edit" })
    .click();
  await page.getByLabel("Password").fill(newPassword);

  try {
    const updateResponsePromise =
      page.waitForResponse(
        (response) =>
          /\/api\/users\/\d+\/$/.test(
            new URL(response.url()).pathname,
          ) &&
          response.request().method() === "PATCH",
      );

    await page
      .getByRole("button", { name: "Update User" })
      .click();
    const updateResponse =
      await updateResponsePromise;
    expect(updateResponse.status()).toBe(200);
    await expect(
      page.getByText("User updated successfully."),
    ).toBeVisible();

    const verificationContext =
      await browser.newContext({
        baseURL: new URL(page.url()).origin,
      });
    try {
      const verificationPage =
        await verificationContext.newPage();

      await verificationPage.goto("/login");
      await verificationPage
        .getByLabel("Username")
        .fill(username);
      await verificationPage
        .getByLabel("Password")
        .fill(originalPassword);
      await verificationPage
        .getByRole("button", { name: "Sign In" })
        .click();
      await expect(
        verificationPage.getByText(
          "Invalid username or password.",
        ),
      ).toBeVisible();

      await signIn(
        verificationPage,
        username,
        newPassword,
      );
      await expect(
        verificationPage.getByRole("heading", {
          name: "Dashboard",
          exact: true,
        }),
      ).toBeVisible();
    } finally {
      await verificationContext.close();
    }
  } finally {
    const editDialog = page.getByRole("heading", {
      name: "Edit User",
    });
    if (await editDialog.count()) {
      await page
        .getByRole("button", {
          name: "Cancel",
          exact: true,
        })
        .click();
    }
    await deleteCreatedUser(page, username);
  }
});

test("admin cannot change their own role or delete their account", async ({
  page,
}) => {
  const { username } = getCredentials("ADMIN");
  await signInAs(page, "ADMIN");
  await page.goto("/users");
  await expect(
    page.getByRole("heading", {
      name: "User Management",
    }),
  ).toBeVisible();

  const currentUserRow = page
    .getByRole("row")
    .filter({
      hasText: username,
    });
  await expect(currentUserRow).toContainText(
    "ADMIN",
  );
  await expect(
    currentUserRow.getByRole("button", {
      name: "Delete",
    }),
  ).toBeDisabled();

  await currentUserRow
    .getByRole("button", { name: "Edit" })
    .click();
  await expect(
    page.getByLabel("Role"),
  ).toBeDisabled();
  await expect(
    page.getByRole("button", {
      name: "Update User",
    }),
  ).toBeEnabled();
});

test("admin can delete another user and remove them from the list", async ({
  page,
}) => {
  await signInAs(page, "ADMIN");
  await page.goto("/users");
  await expect(
    page.getByRole("heading", {
      name: "User Management",
    }),
  ).toBeVisible();

  const username = `pw-delete-${uniqueId()}`;
  await openUserCreationForm(page, username);
  await page
    .getByRole("button", { name: "Create User" })
    .click();

  const row = page
    .getByRole("row")
    .filter({ hasText: username });
  await row
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "Delete User?",
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Delete User" })
    .click();

  await expect(row).toHaveCount(0);
  await expect(
    page.getByText("User deleted successfully."),
  ).toBeVisible();
});

async function fillPalletForm(
  page: Page,
  locationCode: string,
  overrides: Partial<{
    palletNumber: string;
    barcode: string;
    productName: string;
    quantity: string;
  }> = {},
) {
  const id = uniqueId();
  await page
    .getByLabel("Pallet Number")
    .fill(overrides.palletNumber ?? `PW-${id}`);
  await page
    .getByLabel("Barcode")
    .fill(overrides.barcode ?? `PW-BC-${id}`);
  await page
    .getByLabel("Product Name")
    .fill(
      overrides.productName ??
        "Playwright Test Product",
    );
  await page
    .getByLabel("Quantity")
    .fill(overrides.quantity ?? "10");
  await page
    .getByLabel("Storage Location")
    .selectOption(locationCode);
}

async function availableLocationCodes(
  page: Page,
) {
  await expect(
    page.getByText(
      /available storage locations$/,
    ),
  ).toBeVisible();
  return page
    .getByLabel("Storage Location")
    .locator("option")
    .evaluateAll((options) =>
      options
        .map(
          (option) =>
            (option as HTMLOptionElement).value,
        )
        .filter(Boolean),
    );
}

async function firstAvailableLocationCode(
  page: Page,
) {
  const locationCode = (
    await availableLocationCodes(page)
  )[0];
  if (!locationCode) {
    throw new Error(
      "No available storage location was returned.",
    );
  }
  return locationCode;
}

function firstAvailableLocationCodeFrom(
  codes: string[],
) {
  const locationCode = codes[0];
  if (!locationCode) {
    throw new Error(
      "No available storage location was returned.",
    );
  }
  return locationCode;
}

test("admin loads and unloads a pallet and releases its storage location", async ({
  page,
}) => {
  await signInAs(page, "ADMIN");

  const locationsResponsePromise =
    page.waitForResponse((response) =>
      response.url().endsWith("/api/locations/"),
    );
  await page.goto("/pallet-inventory");
  await expect(
    page.getByText("Load New Pallet", {
      exact: true,
    }),
  ).toBeVisible();

  const locationsResponse =
    await locationsResponsePromise;
  const locations =
    (await locationsResponse.json()) as {
      code: string;
      location_type: string;
      is_occupied: boolean;
    }[];
  const expectedAvailableCodes = locations
    .filter(
      (location) =>
        location.location_type === "STORAGE" &&
        !location.is_occupied,
    )
    .map((location) => location.code)
    .sort();
  const actualAvailableCodes =
    await availableLocationCodes(page);
  expect(actualAvailableCodes.sort()).toEqual(
    expectedAvailableCodes,
  );
  expect(actualAvailableCodes).not.toContain(
    "A1",
  );
  expect(
    expectedAvailableCodes.length,
  ).toBeGreaterThan(0);

  const palletNumber = `PW-${uniqueId()}`;
  const locationCode =
    firstAvailableLocationCodeFrom(
      expectedAvailableCodes,
    );
  await fillPalletForm(page, locationCode, {
    palletNumber,
  });
  await page
    .getByRole("button", {
      name: "Load Pallet",
      exact: true,
    })
    .click();

  const palletRow = page
    .getByRole("row")
    .filter({ hasText: palletNumber });
  await expect(palletRow).toContainText(
    "In Warehouse",
  );
  await expect(palletRow).toContainText(
    "Playwright Test Product",
  );

  await page.goto("/warehouse-locations");
  const occupiedSlot = page.getByRole("button", {
    name: `${locationCode}, Occupied`,
  });
  await expect(occupiedSlot).toBeVisible();
  await occupiedSlot.click();
  await expect(
    page.getByText(palletNumber, { exact: true }),
  ).toBeVisible();

  await page.goto("/pallet-inventory");
  await page
    .getByRole("row")
    .filter({ hasText: palletNumber })
    .click();
  await page
    .getByRole("button", {
      name: "Unload Pallet",
    })
    .click();

  const unloadedRow = page
    .getByRole("row")
    .filter({ hasText: palletNumber });
  await expect(unloadedRow).toContainText(
    "Unloaded",
  );
  await expect(
    page.getByRole("button", {
      name: "Unload Pallet",
    }),
  ).toHaveCount(0);
  await expect(
    page.getByText("A1", { exact: true }),
  ).toBeVisible();

  await page.goto("/warehouse-locations");
  await expect(
    page.getByRole("button", {
      name: `${locationCode}, Free`,
    }),
  ).toBeVisible();

  await page.goto("/pallet-inventory");
  const releasedLocationOption = page
    .getByLabel("Storage Location")
    .locator(`option[value="${locationCode}"]`);
  await expect(
    releasedLocationOption,
  ).toHaveCount(1);
});

for (const field of [
  "Pallet Number",
  "Barcode",
  "Product Name",
  "Quantity",
  "Storage Location",
] as const) {
  test(`pallet loading requires ${field.toLowerCase()}`, async ({
    page,
  }) => {
    await openPalletInventory(
      page,
      "ADMIN",
      true,
    );
    const locationCode =
      await firstAvailableLocationCode(page);

    await fillPalletForm(page, locationCode);
    const fieldLocator = page.getByLabel(field);
    if (field === "Storage Location") {
      await fieldLocator.selectOption("");
    } else {
      await fieldLocator.fill("");
    }

    const loadRequests: string[] = [];
    page.on("request", (request) => {
      if (
        request
          .url()
          .endsWith("/api/pallets/load/")
      ) {
        loadRequests.push(request.url());
      }
    });
    await page
      .getByRole("button", {
        name: "Load Pallet",
        exact: true,
      })
      .click();

    const isValid = await fieldLocator.evaluate(
      (field) =>
        (field as HTMLInputElement).validity
          .valid,
    );
    expect(isValid).toBe(false);
    expect(loadRequests).toHaveLength(0);
  });
}

test("pallet loading rejects all-empty and multiple-empty forms", async ({
  page,
}) => {
  await openPalletInventory(page, "ADMIN", true);
  const locationCode =
    await firstAvailableLocationCode(page);

  const loadRequests: string[] = [];
  page.on("request", (request) => {
    if (
      request.url().endsWith("/api/pallets/load/")
    ) {
      loadRequests.push(request.url());
    }
  });

  await page
    .getByRole("button", {
      name: "Load Pallet",
      exact: true,
    })
    .click();
  const allEmptyFormIsValid = await page
    .getByLabel("Pallet Number")
    .evaluate(
      (field) =>
        (field as HTMLInputElement).validity
          .valid,
    );
  expect(allEmptyFormIsValid).toBe(false);

  await fillPalletForm(page, locationCode);
  await page.getByLabel("Barcode").fill("");
  await page.getByLabel("Product Name").fill("");
  await page
    .getByRole("button", {
      name: "Load Pallet",
      exact: true,
    })
    .click();
  const multipleEmptyFormIsValid = await page
    .getByLabel("Barcode")
    .evaluate(
      (field) =>
        (field as HTMLInputElement).validity
          .valid,
    );
  expect(multipleEmptyFormIsValid).toBe(false);
  expect(loadRequests).toHaveLength(0);
});

for (const quantity of [
  "0",
  "-2",
  "1.5",
] as const) {
  test(`pallet loading rejects quantity ${quantity}`, async ({
    page,
  }) => {
    await openPalletInventory(
      page,
      "ADMIN",
      true,
    );
    const locationCode =
      await firstAvailableLocationCode(page);

    await fillPalletForm(page, locationCode, {
      quantity,
    });
    const loadRequests: string[] = [];
    page.on("request", (request) => {
      if (
        request
          .url()
          .endsWith("/api/pallets/load/")
      ) {
        loadRequests.push(request.url());
      }
    });
    const quantityInput =
      page.getByLabel("Quantity");
    await page
      .getByRole("button", {
        name: "Load Pallet",
        exact: true,
      })
      .click();
    const isValid = await quantityInput.evaluate(
      (field) =>
        (field as HTMLInputElement).validity
          .valid,
    );
    expect(isValid).toBe(false);
    expect(loadRequests).toHaveLength(0);
  });
}

for (const invalidField of [
  {
    name: "Pallet Number",
    apiField: "pallet_number",
    value: `PW-${"P".repeat(51)}`,
  },
  {
    name: "Barcode",
    apiField: "barcode",
    value: `BC-${"B".repeat(101)}`,
  },
  {
    name: "Product Name",
    apiField: "product_name",
    value: "P".repeat(201),
  },
]) {
  test(`pallet loading rejects an overlength ${invalidField.name.toLowerCase()}`, async ({
    page,
  }) => {
    await openPalletInventory(
      page,
      "ADMIN",
      true,
    );
    const locationCode =
      await firstAvailableLocationCode(page);
    await fillPalletForm(page, locationCode);
    await page
      .getByLabel(invalidField.name)
      .fill(invalidField.value);

    const responsePromise = page.waitForResponse(
      (response) =>
        response
          .url()
          .endsWith("/api/pallets/load/") &&
        response.status() === 400,
    );
    await page
      .getByRole("button", {
        name: "Load Pallet",
        exact: true,
      })
      .click();
    const response = await responsePromise;
    const errors =
      (await response.json()) as Record<
        string,
        unknown
      >;
    expect(
      errors[invalidField.apiField],
    ).toBeTruthy();
    await expect(
      page.getByRole("row").filter({
        hasText: invalidField.value,
      }),
    ).toHaveCount(0);
  });
}

test("pallet loading rejects duplicate pallet numbers and barcodes", async ({
  page,
}) => {
  await signInAs(page, "ADMIN");
  await page.route("**/api/locations/", (route) =>
    route.fulfill({
      json: [
        {
          id: 2,
          code: "B1",
          row: 1,
          column: "B",
          location_type: "STORAGE",
          is_occupied: false,
        },
      ],
    }),
  );
  const palletsResponsePromise: Promise<
    {
      pallet_number: string;
      barcode: string;
      status: string;
    }[]
  > = page
    .waitForResponse(
      (response) =>
        response
          .url()
          .endsWith("/api/pallets/") &&
        response.status() === 200,
    )
    .then((response) => response.json());
  await page.goto("/pallet-inventory");
  await expect(
    page.getByRole("heading", {
      name: "Pallet Inventory & Operations",
    }),
  ).toBeVisible();
  await expect(
    page.getByText("Load New Pallet", {
      exact: true,
    }),
  ).toBeVisible();

  const pallets = await palletsResponsePromise;
  const existingPallet = pallets.find(
    (pallet) => pallet.status === "IN_WAREHOUSE",
  );
  if (!existingPallet) {
    throw new Error(
      "An in-warehouse pallet is required for duplicate tests.",
    );
  }

  await fillPalletForm(page, "B1", {
    palletNumber: existingPallet.pallet_number,
    barcode: `PW-BC-${uniqueId()}`,
  });
  await expect(
    page.getByRole("button", {
      name: "Load Pallet",
      exact: true,
    }),
  ).toBeEnabled();
  await page
    .getByRole("button", {
      name: "Load Pallet",
      exact: true,
    })
    .click();
  await expect(
    page.getByText(/already in the warehouse/i),
  ).toBeVisible();

  await fillPalletForm(page, "B1", {
    palletNumber: `PW-DUP-${uniqueId()}`,
    barcode: existingPallet.barcode,
  });
  await page
    .getByRole("button", {
      name: "Load Pallet",
      exact: true,
    })
    .click();
  await expect(
    page.getByText(
      /barcode already belongs to another pallet/i,
    ),
  ).toBeVisible();
});
